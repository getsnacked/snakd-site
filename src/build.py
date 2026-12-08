#!/usr/bin/env python3
"""Build the SNAKD brand website from src/content.json.

Usage:  python3 src/build.py
Writes static HTML for every page in Arabic (/) and English (/en/), plus sitemap.xml.
Standard library only. No other dependencies.
"""
import html, json, os, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
C = json.loads((ROOT / "src" / "content.json").read_text(encoding="utf-8"))
S = C["settings"]
SITE = S["site_url"].rstrip("/")
S["survey_endpoint"] = os.environ.get("SNAKD_SURVEY_ENDPOINT", S.get("survey_endpoint", ""))  # test override
PREVIEW = "--preview" in sys.argv          # preview build: survey visible even without an endpoint (answers not saved)
SURVEY_ON = S.get("sections", {}).get("survey") and (bool(S.get("survey_endpoint")) or PREVIEW)
GAMES_ON = bool(S.get("sections", {}).get("games"))
GAME_PAGES = ("games", "game-xo", "game-catch", "game-run", "game-shop")
def nav_pages(drawer=False):
    base = ["home", "menu"] + (["order"] if drawer else []) + (["games"] if GAMES_ON else []) + ["locations", "about"]
    return base
def is_current(p, page):
    return p == page or (p == "games" and page.startswith("game-"))
E = lambda s: html.escape(str(s), quote=True)

ARROW = '<svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'

PAGES = ["home", "menu", "order", "locations", "about", "privacy", "survey", "staff", "games", "game-xo", "game-catch", "game-run", "game-shop"]
SLUG = {"home": "", "menu": "menu/", "order": "order/", "locations": "locations/", "about": "about/", "privacy": "privacy/", "survey": "survey/", "staff": "staff/",
        "games": "games/", "game-xo": "games/xo/", "game-catch": "games/catch/", "game-run": "games/run/", "game-shop": "games/shop/"}

T = {
    "nav": {"home": ("الرئيسية", "Home"), "menu": ("المنيو", "Menu"), "order": ("اطلب الآن", "Order Now"),
            "locations": ("فروعنا", "Locations"), "about": ("عن سناكد", "About"), "privacy": ("الخصوصية", "Privacy"),
            "survey": ("رأيك يفرق معنا", "Your feedback"), "games": ("الألعاب", "Games")},
    "order_now": ("اطلب الآن", "Order Now"),
    "order_snakd": ("اطلب سناكد", "Order SNAKD"),
    "crave_title": ("وش مشتهي اليوم؟", "What's your craving?"),
    "crave_kicker": ("من مطبخنا", "From our kitchen"),
    "prev": ("السابق", "Previous"), "next": ("التالي", "Next"),
    "pause": ("إيقاف التدوير", "Pause rotation"), "play": ("تشغيل التدوير", "Resume rotation"),
    "slide": ("الوجبة", "Meal"), "of": ("من", "of"),
    "carousel_label": ("وجبات مختارة", "Featured meals"),
    "explore": ("شوف المنيو", "Explore the menu"),
    "skip": ("تخطَّ إلى المحتوى", "Skip to content"),
    "menu_btn": ("القائمة", "Menu"),
    "lang_other": ("English", "عربي"),
    "kicker": ("سناك سعودي، من قلب الرياض", "A Saudi snack brand, born in Riyadh"),
    "hero_1": ('خلك <span class="latin">SNAKD.</span>', "Get SNAKD."),
    "hero_2": ("اختار الوناسة.", "Choose happier."),
    "hero_lead": ("فشار طازج، ناتشوز، بونلس وسلاش. اطلب من تطبيقك المفضل أو تعال للشباك.",
                  "Fresh popcorn, nachos, boneless and slushes. Order on your favourite app or come to our window."),
    "hero_tag": ("سناكد كومبو", "SNAKD Combo"),
    "strip": (["طبق من السعادة", "معتمد من القروب", "لذيذ زيادة", "خلك SNAKD"],
              ["A bowl of happiness", "Group chat approved", "Too good", "Get SNAKD"]),
    "fav_kicker": ("من مطبخنا", "From our kitchen"),
    "fav_title": ("المفضلين", "The favourites"),
    "full_menu": ("المنيو كامل", "Full menu"),
    "order_kicker": ("التوصيل", "Delivery"),
    "order_title": ("وين ما كنت، سناكد يوصلك", "Get SNAKD wherever you are"),
    "order_lead": ("اختار تطبيقك المفضل، والباقي علينا.",
                   "Pick your favourite app. We'll handle the rest."),
    "order_on": ("اطلب من", "Order on"),
    "open": ("افتح", "Open"),
    "visit": ("تعال للشباك", "Visit our window"),
    "visit_sub": ("استلم بنفسك", "Pick it up yourself"),
    "directions": ("الاتجاهات", "Directions"),
    "apps_note": ("الطلب والدفع والتوصيل تتم داخل تطبيق التوصيل.", "Ordering, payment and delivery happen inside the delivery app."),
    "find_kicker": ("زورنا", "Visit us"),
    "find_title": ("تعالنا!", "Come visit us!"),
    "all_locations": ("كل الفروع", "All locations"),
    "get_directions": ("افتح في خرائط قوقل", "Get directions"),
    "takeaway": ("استلام", "Takeaway"),
    "hours": ("ساعات العمل", "Opening hours"),
    "dine_in": ("جلسات", "Dine-in"),
    "delivery": ("توصيل عبر التطبيقات", "Delivery via apps"),
    "follow_kicker": ("تابعنا", "Follow us"),
    "follow_title": ("خلك قريب", "Stay in the loop"),
    "about_more": ("قصتنا", "Our story"),
    "kcal": ("سعرة", "kcal"),
    "sar": ("ريال", "SAR"),
    "calories": ("السعرات", "Calories"),
    "allergens": ("مسببات الحساسية", "Allergens"),
    "ask_staff": ("اسأل فريقنا", "Ask our team"),
    "per_serving": ("للحصة", "per serving"),
    "tag": {"new": ("جديد", "New"), "bestseller": ("الأكثر طلباً", "Bestseller"), "signature": ("توقيع سناكد", "Signature")},
    "menu_title": ("المنيو", "The Menu"),
    "menu_lead": ("كل شي ينطلب من تطبيقات التوصيل أو من الشباك.", "Everything here can be ordered on our delivery apps or at our window."),
    "price_note": ("الأسعار بالريال السعودي وشاملة ضريبة القيمة المضافة، وهي أسعار الطلب من الشباك. قد تختلف الأسعار والتوفر في تطبيقات التوصيل.",
                   "Prices are in Saudi riyals, include VAT and apply at our window. Prices and availability on delivery apps may differ."),
    "kcal_note": ("السعرات تقريبية لكل حصة. يحتاج البالغ تقريباً 2000 سعرة في اليوم، وقد تختلف الاحتياجات من شخص لآخر.",
                  "Calories are approximate, per serving. Adults need around 2,000 calories a day; individual needs vary."),
    "allergen_note": ("يتم تحضير الأكل في مطبخ يتعامل مع الجلوتين، القمح، البيض، الحليب، الصويا والمكسرات. إذا عندك حساسية، كلّم فريقنا قبل الطلب.",
                      "Our kitchen handles gluten, wheat, egg, milk, soy and nuts. If you have an allergy, talk to our team before ordering."),
    "close": ("إغلاق", "Close"),
    "sv_title": ("رأيك يفرق معنا!", "Your feedback makes a difference!"),
    "sv_lead": ("6 أسئلة، أقل من دقيقة، وعليها فشار مجاني من عندنا!", "6 questions, under a minute, and a free popcorn on us!"),
    "sv_start": ("ابدأ الاستبيان", "Start the survey"),
    "sv_kicker": ("استبيان سريع", "Quick survey"),
    "sv_anon": ("فشار بأي نكهة تختارها، تستلمه من شباك سناكد المروج.", "Popcorn in any flavour you like, picked up at the SNAKD Al Muruj window."),
    "sv_next": ("التالي", "Next"), "sv_back": ("رجوع", "Back"), "sv_send": ("أرسل رأيك", "Send feedback"),
    "sv_step": ("سؤال", "Question"), "sv_of": ("من", "of"),
    "sv_pick": ("اختر إجابة عشان تكمل.", "Pick an answer to continue."),
    "sv_comment": ("تعليق إضافي (اختياري)", "Anything else? (optional)"),
    "sv_na": ("ما جربت سناكد", "I haven't tried SNAKD"),
    "sv_low": ("ما أنصح أبداً", "Not likely"), "sv_high": ("أنصح أكيد", "Very likely"),
    "sv_sending": ("لحظة، نرسل رأيك…", "Sending…"),
    "sv_done_t": ("كفو عليك!", "You nailed it!"),
    "sv_done": ("شكراً على وقتك ورأيك. بمساعدتك نقدر نخلي تجربتك مع سناكد أحلى.", "Thanks for your time and feedback. With your help we can make SNAKD even better."),
    "sv_err": ("ما قدرنا نحفظ رأيك الحين. إجاباتك محفوظة على جهازك، جرّب مرة ثانية.", "We couldn't save your answers right now. They're kept on your device, so please try again."),
    "sv_retry": ("جرّب مرة ثانية", "Try again"),
    "sv_again": ("أرسلت رأيك قبل شوي. شكراً لك!", "You already sent your feedback recently. Thank you!"),
    "sv_privacy": ("إجاباتك مجهولة. الاسم والرقم فقط لكود الفشار، ونحفظهم منفصلين عن إجاباتك.", "Your answers are anonymous. Your name and number are only for the popcorn code and are kept separate from your answers."),
    "vc_step": ("فشارك المجاني علينا!", "Your free popcorn is on us!"),
    "vc_intro": ("اكتب اسمك ورقم جوالك ونعطيك كود فشار مجاني بأي نكهة تختارها، تستلمه من شباك سناكد المروج. الكود صالح 7 أيام.", "Add your name and mobile number and we'll give you a code for a free popcorn in any flavour, to pick up at the SNAKD Al Muruj window. The code is valid for 7 days."),
    "vc_name": ("الاسم", "Name"), "vc_phone": ("رقم الجوال", "Mobile number"),
    "vc_consent": ("أوافق إن سناكد يحفظ اسمي ورقمي لإصدار الكود والتحقق منه فقط. ما ينربطون بإجاباتي، وينحذفون بعد 6 شهور.", "I agree that SNAKD keeps my name and number only to issue and check this code. They aren't linked to my answers and are deleted after 6 months."),
    "vc_one": ("كود واحد لكل رقم جوال كل 30 يوم.", "One code per mobile number every 30 days."),
    "vc_get": ("أرسل واحصل على الفشار", "Send & get my popcorn"),
    "vc_skip": ("أرسل بدون فشار", "Send without popcorn"),
    "vc_err_name": ("اكتب اسمك (حرفين على الأقل، حروف فقط).", "Enter your name (at least 2 letters, letters only)."),
    "vc_err_phone": ("اكتب رقم جوال سعودي يبدأ بـ 05، مثل 0512345678.", "Enter a Saudi mobile number starting with 05, like 0512345678."),
    "vc_err_consent": ("وافق على حفظ اسمك ورقمك عشان نقدر نعطيك الكود.", "Tick the box so we can issue your code."),
    "vc_title": ("فشار مجاني بأي نكهة", "Free popcorn, any flavour"),
    "vc_show": ("ورّ هذا الكود في شباك سناكد المروج.", "Show this code at the SNAKD Al Muruj window."),
    "vc_for": ("باسم", "For"), "vc_until": ("صالح لين", "Valid until"),
    "vc_shot": ("خذ لقطة شاشة عشان ما يضيع الكود.", "Take a screenshot so you don't lose your code."),
    "vc_existing": ("عندك كود فعّال من قبل، وهذا هو:", "You already have an active code. Here it is:"),
    "vc_recent": ("هذا الرقم أخذ فشار مجاني خلال آخر 30 يوم. تقدر تاخذ واحد ثاني من {date}.", "This number already got a free popcorn in the last 30 days. You can get another one from {date}."),
    "vc_flavours": ("النكهات:", "Flavours:"),
    "st_title": ("تحقق من كود الفشار", "Check a popcorn code"),
    "st_lead": ("للموظفين فقط. اكتب الكود اللي يوريك إياه العميل.", "Staff only. Type the code the customer shows you."),
    "st_pin": ("رمز الموظفين", "Staff PIN"), "st_code": ("كود الفشار", "Popcorn code"),
    "st_check": ("تحقق", "Check"), "st_redeem": ("سلّم الفشار", "Hand over popcorn"),
    "st_confirm": ("أكّد التسليم", "Confirm hand-over"),
    "st_valid": ("صالح", "Valid"), "st_done": ("تم! سلّم الفشار للعميل.", "Done! Hand over the popcorn."),
    "st_used": ("مستخدم من قبل", "Already used"), "st_expired": ("منتهي", "Expired"),
    "st_nf": ("الكود غير موجود. تأكد من الحروف.", "Code not found. Check the letters."),
    "st_badpin": ("رمز الموظفين غلط.", "Wrong staff PIN."),
    "st_locked": ("محاولات كثيرة غلط. انتظر 15 دقيقة.", "Too many wrong tries. Wait 15 minutes."),
    "st_nopin": ("رمز الموظفين ما تم إعداده بعد.", "The staff PIN hasn't been set up yet."),
    "st_net": ("ما قدرنا نتصل. تأكد من الإنترنت وجرّب مرة ثانية.", "Couldn't connect. Check the internet and try again."),
    "st_forget": ("انسَ الرمز على هذا الجهاز", "Forget PIN on this device"),
    "st_name": ("الاسم", "Name"), "st_phone": ("الجوال", "Mobile"), "st_on": ("بتاريخ", "On"),
    "st_src": ("المصدر", "From"), "st_srcgames": ("جائزة الألعاب (30 مستوى)", "Games prize (30 levels)"), "st_srcshop": ("جائزة محلك سناكد (مستوى 15)", "My SNAKD Shop prize (level 15)"),
    "st_ask": ("اطلب من العميل آخر 4 أرقام من جواله وتأكد إنها مطابقة.", "Ask the customer for the last 4 digits of their mobile and check they match."),
    "sv_preview": ("نسخة معاينة: الإجابات ما تنحفظ.", "Preview version: answers are not saved."),
    "visit_us": ("زورنا", "Visit us"),
    "follow": ("تابعنا", "Follow us"),
    "explore_site": ("استكشف", "Explore"),
    "feedback": ("شاركنا رأيك", "Share your feedback"),
    "details": ("التفاصيل", "details"),
    "order_page_title": ("اطلب الآن", "Order Now"),
    "order_page_lead": ("اختر تطبيق التوصيل، أو تعال للشباك واستلم بنفسك.", "Choose a delivery app, or come to our window and pick it up."),
    "loc_title": ("فروعنا", "Locations"),
    "loc_lead": ("مكان واحد اليوم، والجاي أكثر.", "One spot today. More on the way."),
    "about_title": ("عن سناكد", "About SNAKD"),
    "about_who": ("سناكد علامة سعودية للسناك، انولدت في الرياض. فشار طازج، ناتشوز، بونلس، جوانب مقرمشة وسلاش، مصنوعة للمشاركة.",
                  "SNAKD is a Saudi snack brand born in Riyadh. Fresh popcorn, nachos, boneless, crispy sides and slushes, made for sharing."),
    "contact": ("تواصل", "Contact"),
    "footer_line": ("سناك سعودي، من قلب الرياض.", "A Saudi snack brand, born in Riyadh."),
    "rights": ("جميع الحقوق محفوظة", "All rights reserved"),
    "legacy": ("استبيان الفشار متوقف حالياً. شكراً لك! تقدر تطلب من هنا.", "The popcorn survey is paused for now. Thank you! You can order right here."),
    "privacy_title": ("الخصوصية", "Privacy"),
    "privacy": (
        [("ما نجمعه", "الموقع ما يستخدم أدوات تتبّع أو إعلانات. إجابات الاستبيان مجهولة وما نربطها باسمك أو رقمك، ونستخدمها فقط لتحسين سناكد."),
         ("كود الفشار المجاني", "إذا طلبت كود الفشار بعد الاستبيان، نطلب اسمك ورقم جوالك لإصدار الكود والتحقق منه عند الاستلام، ولمنع تكرار الكود لنفس الرقم أكثر من مرة كل 30 يوم. نحفظهم منفصلين عن إجاباتك في حساب سناكد على Google، وما يشوفهم إلا فريق سناكد، وما نستخدمهم لتسويق أو رسائل، وما نشاركهم مع أحد. نحذفهم تلقائياً بعد 6 شهور، وتقدر تطلب حذفهم قبل كذا عن طريق الإيميل بالأسفل."),
         ("الألعاب", "تقدمك في المستويات ينحفظ على جوالك. عشان نتأكد من جائزة الألعاب نرسل لسيرفرنا رقم عشوائي للجهاز ورقم المستوى ووقت اللعب فقط، بدون اسم أو رقم. الاسم ورقم الجوال نطلبهم بس لما تستلم الجائزة، ونعاملهم مثل كود الاستبيان. في لعبة محلك سناكد، إذا أرسلت اقتراح صنف جديد نحفظ الاقتراح، واسمك إذا كتبته (اختياري)، ومستوى محلك، في حساب سناكد على Google عشان يقرأه فريق سناكد."),
         ("على جهازك", "نحفظ في متصفحك اختيار اللغة، ومسودة الاستبيان لين ترسله، وكود الفشار لين ينتهي، وتقدمك في الألعاب. تقدر تمسحها من إعدادات المتصفح."),
         ("الروابط الخارجية", "أزرار الطلب تنقلك لتطبيقات التوصيل، وروابط التواصل تنقلك لحساباتنا. هذي الخدمات لها سياسات خصوصية خاصة فيها."),
         ("تواصل معنا", "لأي سؤال عن الخصوصية راسلنا على الإيميل بالأسفل.")],
        [("What we collect", "This website uses no tracking or advertising tools. Survey answers are anonymous, are not linked to your name or number, and are used only to improve SNAKD."),
         ("Free popcorn code", "If you ask for the popcorn code after the survey, we ask for your name and mobile number to issue the code, check it when you collect, and make sure each number gets one code every 30 days at most. They are stored separately from your answers in SNAKD's Google account, seen only by the SNAKD team, never used for marketing or messages, and never shared. They are deleted automatically after 6 months, and you can ask us to delete them sooner by email at the address below."),
         ("Games", "Your level progress is saved on your phone. To check the games prize we send our server only a random device code, the level number and the play time, with no name or number. We ask for your name and mobile only when you claim the prize, and handle them like the survey code. In My SNAKD Shop, if you suggest a new item we keep the idea, your name if you add it (optional) and your shop level in SNAKD's Google account so the SNAKD team can read it."),
         ("On your device", "Your browser keeps your language choice, your survey draft until you send it, your popcorn code until it expires, and your game progress. You can clear them in your browser settings."),
         ("Links to other services", "Order buttons take you to delivery apps and social links take you to our accounts. Those services have their own privacy policies."),
         ("Contact us", "For any privacy question, email us at the address below.")]),
}

def t(key, L):
    v = T[key]
    return v[0] if L == "ar" else v[1]

def loc(d, L):
    return d.get(L) or d.get("en") or ""

def url(page, L):
    return ("/" if L == "ar" else "/en/") + SLUG[page]

def ar_digits(n):
    return str(n)

def img_tag(photo, alt, sizes="(max-width:560px) 50vw, 280px", eager=False):
    if not photo:
        return None
    big = ROOT / "img" / f"{photo}-960.webp"
    srcset = f"/img/{photo}-480.webp 480w" + (f", /img/{photo}-640.webp 640w, /img/{photo}-960.webp 960w" if big.exists() else "")
    load = ('fetchpriority="high"' if eager == "high" else 'decoding="async"') if eager else 'loading="lazy" decoding="async"'
    return f'<img src="/img/{photo}-480.webp" srcset="{srcset}" sizes="{sizes}" width="480" height="480" alt="{E(alt)}" {load}>'

PARTNERS = [p for p in C["partners"] if p["active"] and p["url"]]
SOCIAL = [s for s in C["social"] if s["active"] and s["url"]]
ITEMS = [i for i in C["items"] if i.get("active", True)]  # active:false hides an item everywhere
CATS = C["categories"]
STORES = C["stores"]

# ---------- pieces ----------
def head(page, L, title, desc):
    alt_ar, alt_en = SITE + url(page, "ar"), SITE + url(page, "en")
    canon = alt_ar if L == "ar" else alt_en
    og_locale = "ar_SA" if L == "ar" else "en_US"
    return f"""<!doctype html>
<html lang="{L}" dir="{'rtl' if L == 'ar' else 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{canon}">
<link rel="alternate" hreflang="ar" href="{alt_ar}">
<link rel="alternate" hreflang="en" href="{alt_en}">
<link rel="alternate" hreflang="x-default" href="{alt_ar}">
<meta name="theme-color" content="#B80106">
<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png">
<link rel="icon" type="image/png" sizes="64x64" href="/icons/favicon-64.png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SNAKD">
<meta property="og:url" content="{canon}">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{SITE}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{og_locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{SITE}/og-image.jpg">
<link rel="preload" href="/assets/{'cairo-arabic-900-normal-DrpAh93K' if L == 'ar' else 'anton-latin-400-normal-CgrieXVz'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v=7">
<script src="/assets/site.js?v=7" defer></script>
{game_head(page)}{jsonld(page, L)}
</head>
<body>
<a class="skip" href="#main">{t('skip', L)}</a>
"""

GAMES_V = "3"
def game_head(page):
    if page not in GAME_PAGES:
        return ""
    css = (ROOT / "assets" / "games" / "games.css").read_text(encoding="utf-8")
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r"\s*\n\s*", "", css)
    out = f"<style>{css}</style>\n"
    if page == "games":
        out += '<link rel="preload" as="image" href="/img/mascot/hero-sm.webp" imagesrcset="/img/mascot/hero-sm.webp 282w, /img/mascot/hero.webp 565w" imagesizes="(max-width:760px) 220px, 340px" fetchpriority="high">\n'
    if page.startswith("game-"):
        gid = page[5:]
        out += (f'<script src="/assets/games/kit.js?v={GAMES_V}" defer></script>\n'
                f'<script src="/assets/games/{gid}.js?v={GAMES_V}" defer></script>\n')
    return out

def jsonld(page, L):
    st = STORES[0]
    data = {
        "@context": "https://schema.org", "@type": "FastFoodRestaurant", "@id": SITE + "/#restaurant",
        "name": "SNAKD", "alternateName": "سناكد", "url": SITE + "/",
        "logo": SITE + "/icons/icon-512.png", "image": SITE + "/og-image.jpg",
        "description": loc({"ar": T["about_who"][0], "en": T["about_who"][1]}, L),
        "servesCuisine": ["Snacks", "Popcorn"], "currenciesAccepted": "SAR", "email": S["email"],
        "address": {"@type": "PostalAddress", "addressLocality": "Riyadh", "addressCountry": "SA"},
        "hasMap": st["maps_url"], "hasMenu": SITE + url("menu", L),
        "sameAs": [s["url"] for s in SOCIAL],
    }
    if st["address"]["en"]:
        data["address"].update({"streetAddress": "Shuhada Badr, Al Muruj", "postalCode": "12283"})
    if st.get("hours_table"):
        data["openingHoursSpecification"] = [{"@type": "OpeningHoursSpecification", "dayOfWeek": h["schema"]["d"], "opens": h["schema"]["o"], "closes": h["schema"]["c"]} for h in st["hours_table"]]
    if st["phone"]:
        data["telephone"] = st["phone"]
    if page == "menu":
        data["hasMenu"] = {"@type": "Menu", "inLanguage": L, "hasMenuSection": [
            {"@type": "MenuSection", "name": loc(c["name"], L), "hasMenuItem": [
                dict({"@type": "MenuItem", "name": loc(i["name"], L), "description": loc(i["desc"], L)},
                     **({"offers": {"@type": "Offer", "price": i["price"], "priceCurrency": "SAR"}} if S["show_prices"] and i.get("price") is not None else {}),
                     **({"nutrition": {"@type": "NutritionInformation", "calories": f"{i['kcal']} calories"}} if i["kcal"] and S.get("show_kcal", True) else {}))
                for i in ITEMS if i["cat"] == c["id"]]} for c in CATS]}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "</script>"

def header(page, L):
    links = "".join(f'<a href="{url(p, L)}"{" aria-current=page" if is_current(p, page) else ""}>{T["nav"][p][0 if L == "ar" else 1]}</a>'
                    for p in nav_pages())
    other = "en" if L == "ar" else "ar"
    lang = f'<a class="lang" href="{url(page, other)}" hreflang="{other}" lang="{other}" data-lang-switch="{other}">{t("lang_other", L)}</a>'
    dlinks = "".join(f'<a class="d-link" href="{url(p, L)}"{" aria-current=page" if is_current(p, page) else ""}>{T["nav"][p][0 if L == "ar" else 1]}</a>'
                     for p in nav_pages(True))
    soc = "".join(f'<a class="btn btn-line btn-sm" href="{E(s["url"])}" rel="noopener" target="_blank">{E(s["name"])}</a>' for s in SOCIAL)
    return f"""<header class="hdr">
<div class="wrap">
<a class="logo" href="{url('home', L)}"><img src="/img/snakd-logo-200.webp" srcset="/img/snakd-logo-200.webp 200w, /img/snakd-logo-400.webp 400w" sizes="90px" width="200" height="107" alt="SNAKD سناكد"></a>
<nav class="nav" aria-label="{'الرئيسية' if L == 'ar' else 'Main'}">{links}</nav>
{lang}
<a class="btn btn-red btn-sm order-cta" href="{url('order', L)}" data-order>{t('order_now', L)}</a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="drawer"><span></span><b class="sr">{t('menu_btn', L)}</b></button>
</div>
</header>
<div class="drawer" id="drawer">
{dlinks}
<div class="d-foot">{lang.replace('class="lang"', 'class="btn btn-line btn-sm"')}{soc}</div>
</div>
"""

def partner_rows(L, with_visit=True):
    rows = []
    for p in PARTNERS:
        name = loc(p["name"], L)
        logo = f'<img src="{E(p["logo"])}" alt="" width="48" height="48">' if p["logo"] else E(name[0])
        rows.append(f'<a class="partner" href="{E(p["url"])}" rel="noopener" target="_blank" data-partner="{p["id"]}">'
                    f'<span class="pl" aria-hidden="true">{logo}</span>'
                    f'<span class="pt"><small>{t("order_on", L)}</small><b>{E(name)}</b></span>'
                    f'<span class="go">{t("open", L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span></a>')
    if with_visit:
        st = STORES[0]
        rows.append(f'<a class="partner visit" href="{E(st["maps_url"])}" rel="noopener" target="_blank" data-partner="maps">'
                    f'<span class="pl" aria-hidden="true"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M12 22s7-6.4 7-12a7 7 0 10-14 0c0 5.6 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg></span>'
                    f'<span class="pt"><small>{t("visit_sub", L)}</small><b>{t("visit", L)}</b></span>'
                    f'<span class="go">{t("directions", L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span></a>')
    return "".join(rows)

def order_dialog(L):
    return f"""<dialog class="od" id="order-dialog" aria-labelledby="od-h">
<button class="x" type="button" data-close aria-label="{t('close', L)}"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>
<div class="in">
<p class="kicker">{t('order_kicker', L)}</p>
<h2 class="display" id="od-h">{t('order_title', L)}</h2>
<p class="muted" style="margin:6px 0 18px">{t('order_page_lead', L)}</p>
<div class="partners">{partner_rows(L)}</div>
<p class="fine">{t('apps_note', L)}</p>
</div>
</dialog>
"""

def footer(L):
    nav = "".join(f'<li><a href="{url(p, L)}">{T["nav"][p][0 if L == "ar" else 1]}</a></li>' for p in nav_pages(True))
    soc = "".join(f'<li><a href="{E(s["url"])}" rel="noopener" target="_blank" data-social="{s["id"]}">{E(s["name"])} <span class="num">{E(s["handle"])}</span></a></li>' for s in SOCIAL)
    if SURVEY_ON:
        soc += f'<li><a href="{url("survey", L)}">{t("feedback", L)}</a></li>'
    apps = "".join(f'<li><a href="{E(p["url"])}" rel="noopener" target="_blank" data-partner="{p["id"]}">{E(loc(p["name"], L))}</a></li>' for p in PARTNERS)
    st = STORES[0]
    hrs = "".join(f'<li class="f-hours"><span>{E(loc(h["days"], L))}</span> <span{" class=num" if L == "en" else ""}>{E(loc(h["time"], L))}</span></li>' for h in st.get("hours_table", []))
    phone = f'<li><a href="tel:{E(st["phone"])}" class="num">{E(st["phone"])}</a></li>' if st["phone"] else ""
    other = "en" if L == "ar" else "ar"
    return f"""<footer class="ftr">
<div class="wrap">
<div class="cols">
<div class="brand"><a class="f-logo" href="{url('home', L)}"><img src="/img/snakd-logo-200.webp" srcset="/img/snakd-logo-200.webp 200w, /img/snakd-logo-400.webp 400w" sizes="120px" width="200" height="107" alt="SNAKD سناكد" loading="lazy"></a>
<p class="tag-line">{t('footer_line', L)}</p>
<a class="btn btn-cream btn-sm" href="{url('order', L)}" data-order>{t('order_now', L)}</a></div>
<div><h2>{t('explore_site', L)}</h2><ul>{nav}</ul></div>
<div><h2>{t('order_on', L)}</h2><ul>{apps}</ul></div>
<div><h2>{t('visit_us', L)}</h2><ul><li><a href="{E(st['maps_url'])}" rel="noopener" target="_blank" data-partner="maps">{E(loc(st['name'], L))}</a></li>
<li>{E(loc(st['address'], L))}</li>{hrs}{phone}</ul></div>
<div><h2>{t('follow', L)}</h2><ul>{soc}<li><a href="mailto:{S['email']}" class="num">{S['email']}</a></li></ul></div>
</div>
<div class="bottom"><span>© <span class="num">{S['year']}</span> SNAKD. {t('rights', L)}.</span>
<span><a href="{url('privacy', L)}">{T['nav']['privacy'][0 if L == 'ar' else 1]}</a> · <a href="{url('home', other)}" hreflang="{other}" lang="{other}" data-lang-switch="{other}">{t('lang_other', L)}</a></span></div>
</div>
</footer>
"""

def price_html(i, L):
    if not S["show_prices"] or i.get("price") is None:
        return ""
    return f'<span class="price num">{i["price"]} {t("sar", L)}</span>' if L == "ar" else f'<span class="price num">SAR {i["price"]}</span>'

def card(i, L, sizes="(max-width:560px) 50vw, 280px", eager=False):
    name, desc = loc(i["name"], L), loc(i["desc"], L)
    tags = "".join(f'<span class="tag {g}">{T["tag"][g][0 if L == "ar" else 1]}</span>' for g in i["tags"])
    im = img_tag(i["photo"], name, sizes, eager)
    ph = f'<span class="ph">{im}</span>' if im else f'<span class="ph type" aria-hidden="true"><b>{E(name)}</b></span>'
    kcal = f'<span class="kcal num">{i["kcal"]} {t("kcal", L)}</span>' if i["kcal"] and S.get("show_kcal", True) else ""
    im_big = img_tag(i["photo"], name, "(max-width:640px) 100vw, 380px")
    pd_ph = f'<div class="ph">{im_big}</div>' if im_big else f'<div class="ph type" aria-hidden="true"><b>{E(name)}</b></div>'
    kc = f'{i["kcal"]} {t("kcal", L)} {t("per_serving", L)}' if i["kcal"] else t("ask_staff", L)
    al = loc(i["allergens"], L) if i["allergens"] else t("ask_staff", L)
    pr = f'<p style="margin:0">{price_html(i, L)}</p>' if S["show_prices"] else ""
    more = f"""<div class="more">{pd_ph}<div class="bd">
<h3 class="pd-title">{E(name)}</h3><p class="ds">{E(desc)}</p>{pr}
<dl>{f"<dt>{t('calories', L)}</dt><dd>{E(kc)}</dd>" if S.get("show_kcal", True) else ""}<dt>{t('allergens', L)}</dt><dd>{E(al)}</dd></dl>
<a class="btn btn-red" href="{url('order', L)}" data-order>{t('order_now', L)}</a></div></div>"""
    return f"""<article class="card" data-id="{i['id']}">
<span class="tags">{tags}</span>{ph}
<div class="bd"><h3>{E(name)}</h3><p class="ds">{E(desc)}</p><p class="meta">{price_html(i, L)}{kcal}</p></div>
<button class="hit" type="button" aria-haspopup="dialog"><span class="sr">{E(name)}: {t('details', L)}</span></button>
{more}</article>"""

def product_dialog(L):
    return f"""<dialog class="pd" id="product-dialog" aria-labelledby="pd-h">
<button class="x" type="button" data-close aria-label="{t('close', L)}"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>
<div class="slot"></div>
</dialog>
"""

CLK = '<svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'

def store_card(st, L, heading="h3"):
    name = loc(st["name"], L)
    photo = f'<img src="{E(st["photo"])}" alt="{E(name)}" loading="lazy">' if st["photo"] else '<span class="big latin">SNAKD<br><span>RIYADH</span></span>'
    lines = []
    if loc(st["address"], L):
        lines.append(f'<li><span class="ic"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M12 22s7-6.4 7-12a7 7 0 10-14 0c0 5.6 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg></span><span>{E(loc(st["address"], L))}</span></li>')
    else:
        lines.append(f'<li><span class="ic"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M12 22s7-6.4 7-12a7 7 0 10-14 0c0 5.6 7 12 7 12z" fill="currentColor"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg></span><span>{E(loc(st["city"], L))}</span></li>')
    if st.get("hours_table"):
        rows = "".join(f'<tr><th scope="row">{E(loc(h["days"], L))}</th><td{' class="num"' if L == "en" else ""}>{E(loc(h["time"], L))}</td></tr>' for h in st["hours_table"])
        lines.append(f'<li><span class="ic">{CLK}</span><table class="hours"><caption class="sr">{t("hours", L)}</caption>{rows}</table></li>')
    chips = [t("takeaway", L)] if st["services"].get("takeaway") else []
    if st["services"].get("dine_in"):
        chips.append(t("dine_in", L))
    chips.append(t("delivery", L))
    chip_html = "".join(f'<span class="chip">{c}</span>' for c in chips)
    return f"""<article class="store">
<div class="ph">{photo}</div>
<div class="bd">
<{heading}>{E(name)}</{heading}>
<ul>{''.join(lines)}</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px">{chip_html}</div>
<div class="acts"><a class="btn btn-red" href="{E(st['maps_url'])}" rel="noopener" target="_blank" data-partner="maps">{t('get_directions', L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
<a class="btn btn-line" href="{url('order', L)}" data-order>{t('order_now', L)}</a></div>
</div>
</article>"""

def social_block(L):
    return "".join(f'<a class="soc" href="{E(s["url"])}" rel="noopener" target="_blank" data-social="{s["id"]}"><span><b>{E(s["name"])}</b><small>{E(s["handle"])}</small></span><span class="go"><span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span></a>' for s in SOCIAL)

def page_end(L, product=False):
    return order_dialog(L) + (product_dialog(L) if product else "") + footer(L) + "</body>\n</html>\n"

# ---------- pages ----------
def showcase(L):
    ids = S.get("showcase", [])
    items = [next(i for i in ITEMS if i["id"] == x) for x in ids]
    n = len(items)
    slides = ""
    for k, i in enumerate(items):
        name, desc = loc(i["name"], L), loc(i["desc"], L)
        tags = "".join(f'<span class="tag {g}">{T["tag"][g][0 if L == "ar" else 1]}</span>' for g in i["tags"])
        img = img_tag(i["photo"], name, "(max-width:900px) calc(100vw - 40px), 600px", eager=False)
        slides += (f'<div class="slide{" on" if k == 0 else ""}" id="meal-{i["id"]}" role="group" aria-roledescription="{"شريحة" if L == "ar" else "slide"}" '
                   f'aria-label="{k + 1} {t("of", L)} {n}"{"" if k == 0 else " aria-hidden=true"}>'
                   f'<div class="s-img">{img}</div>'
                   f'<div class="s-txt" data-n="0{k + 1}"><span class="tags">{tags}</span>'
                   f'<h3 class="display">{E(name)}</h3><p class="lead">{E(desc)}</p>'
                   f'<div class="ctas"><a class="btn btn-red" href="{url("order", L)}" data-order{"" if k == 0 else " tabindex=-1"}>{t("order_snakd", L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>'
                   f'<a class="btn btn-line" href="{url("menu", L)}#{i["id"]}"{"" if k == 0 else " tabindex=-1"}>{t("explore", L)}</a></div></div></div>')
    dots = "".join(f'<button type="button" class="dot{" on" if k == 0 else ""}" aria-label="{t("slide", L)} {k + 1} {t("of", L)} {n}"{" aria-current=true" if k == 0 else ""}><span class="bar"></span></button>' for k in range(n))
    return f"""<section class="crave" aria-labelledby="crave-h">
<div class="wrap">
<div class="sec-head"><div><p class="kicker">{t('crave_kicker', L)}</p><h2 class="display" id="crave-h">{t('crave_title', L)}</h2></div>
<a class="btn btn-line" href="{url('menu', L)}">{t('full_menu', L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a></div>
<div class="carousel" aria-roledescription="{'عرض متحرك' if L == 'ar' else 'carousel'}" aria-label="{t('carousel_label', L)}" data-interval="4500">
<div class="slides" aria-live="off">{slides}</div>
<div class="c-ctrl">
<button type="button" class="c-btn c-prev" aria-label="{t('prev', L)}"><span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M20 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
<div class="dots">{dots}</div>
<button type="button" class="c-btn c-next" aria-label="{t('next', L)}"><span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>
<button type="button" class="c-btn c-pause" aria-label="{t('pause', L)}" data-pause="{t('pause', L)}" data-play="{t('play', L)}"><span class="i-pause" aria-hidden="true"></span></button>
</div>
</div>
</div>
</section>
"""

def partner_tiles(L):
    tiles = ""
    for p in PARTNERS:
        name = loc(p["name"], L)
        mark = f'<img src="{E(p["logo"])}" alt="" width="120" height="48">' if p["logo"] else f'<span class="pt-name">{E(name)}</span>'
        tiles += (f'<a class="ptile" href="{E(p["url"])}" rel="noopener" target="_blank" data-partner="{p["id"]}">'
                  f'{mark}<span class="sr">{t("order_on", L)} {E(name)}</span><span class="pt-go">{t("order_on", L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span></a>')
    return f'<div class="ptiles">{tiles}</div>'

def p_home(L):
    st = STORES[0]
    sec = S.get("sections", {})
    out = head("home", L, "SNAKD سناكد | " + ("سناك سعودي من الرياض" if L == "ar" else "Saudi snack brand, Riyadh"),
               t("hero_lead", L)) + header("home", L)
    out += f"""<main id="main">
<div class="wrap"><p class="notice" id="legacy" hidden>{t('legacy', L)}</p></div>
<section class="hero">
<div class="wrap">
<div>
<p class="kicker">{t('kicker', L)}</p>
<h1 class="display">{t('hero_1', L)}<br><span class="r">{t('hero_2', L)}</span></h1>
<p class="lead">{t('hero_lead', L)}</p>
<div class="ctas"><a class="btn btn-red" href="{url('order', L)}" data-order>{t('order_snakd', L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
<a class="btn btn-line" href="{url('menu', L)}">{t('explore', L)}</a></div>
</div>
<div class="hero-img"><img src="/img/hero-nachos-720.webp" srcset="/img/hero-nachos-560.webp 560w, /img/hero-nachos-720.webp 720w, /img/hero-nachos-960.webp 960w, /img/hero-nachos-1254.webp 1254w" sizes="(max-width:900px) calc(100vw - 40px), 560px" width="720" height="720" alt="{'ناتشوز يور واي من سناكد مع صوص الجبن والسالسا' if L == 'ar' else 'SNAKD Nachos Your Way with cheese sauce and salsa'}" fetchpriority="high"></div>
</div>
</section>

{showcase(L)}

<section class="red partners-sec" aria-labelledby="ord-h">
<div class="wrap">
<div class="sec-head"><div><p class="kicker">{t('order_kicker', L)}</p><h2 class="display" id="ord-h">{t('order_title', L)}</h2>
<p class="lead">{t('order_lead', L)}</p></div></div>
{partner_tiles(L)}
</div>
</section>

<section aria-labelledby="find-h">
<div class="wrap">
<div class="sec-head"><div><p class="kicker">{t('find_kicker', L)}</p><h2 class="display" id="find-h">{t('find_title', L)}</h2></div>
<a class="btn btn-line" href="{url('locations', L)}">{t('all_locations', L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a></div>
{store_card(st, L)}
</div>
</section>

{survey_section(L)}
<section class="soft" aria-labelledby="soc-h">
<div class="wrap">
<div class="sec-head"><div><p class="kicker">{t('follow_kicker', L)}</p><h2 class="display" id="soc-h">{t('follow_title', L)}</h2></div></div>
<div class="social">{social_block(L)}</div>
</div>
</section>
</main>
"""
    return out + page_end(L)

def p_menu(L):
    chips = "".join(f'<a href="#{c["id"]}">{E(loc(c["name"], L))}</a>' for c in CATS)
    blocks = ""
    for n, c in enumerate(CATS):
        its = [i for i in ITEMS if i["cat"] == c["id"]]
        if not its:
            continue
        blocks += f'<div class="cat-block" id="{c["id"]}"><h2 class="display">{E(loc(c["name"], L))}</h2><div class="grid">{"".join(card(i, L, eager=("high" if (n == 0 and k == 0) else (n == 0 and k < 4))) for k, i in enumerate(its))}</div></div>'
    notes = (f'<p>{t("price_note", L)}</p>' if S["show_prices"] else "") + (f'<p>{t("kcal_note", L)}</p>' if S.get("show_kcal", True) else "") + f'<p>{t("allergen_note", L)}</p>'
    out = head("menu", L, ("المنيو | SNAKD سناكد" if L == "ar" else "Menu | SNAKD"),
               ("منيو سناكد: فشار، ناتشوز، بونلس، جوانب ومشروبات، مع مسببات الحساسية." if L == "ar"
                else "The SNAKD menu: popcorn, nachos, boneless, sides and drinks, with allergen info.")) + header("menu", L)
    out += f"""<main id="main">
<div class="wrap page-head"><p class="kicker">SNAKD</p><h1 class="display">{t('menu_title', L)}</h1><p class="lead">{t('menu_lead', L)}</p>
<div class="ctas" style="margin-top:22px"><a class="btn btn-red" href="{url('order', L)}" data-order>{t('order_now', L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a></div></div>
<nav class="cats" aria-label="{'أقسام المنيو' if L == 'ar' else 'Menu categories'}"><div class="wrap">{chips}</div></nav>
<div class="wrap">{blocks}<div class="note-box">{notes}</div></div>
<div style="height:60px"></div>
</main>
"""
    return out + page_end(L, product=True)

def p_order(L):
    out = head("order", L, ("اطلب الحين | SNAKD سناكد" if L == "ar" else "Order Now | SNAKD"), t("order_page_lead", L)) + header("order", L)
    out += f"""<main id="main">
<div class="wrap page-head" style="max-width:640px"><p class="kicker">{t('order_kicker', L)}</p><h1 class="display">{t('order_page_title', L)}</h1><p class="lead">{t('order_page_lead', L)}</p></div>
<section style="padding-top:24px"><div class="wrap" style="max-width:640px">
<div class="partners">{partner_rows(L)}</div>
<p class="muted" style="font-size:14px;margin-top:16px">{t('apps_note', L)}</p>
</div></section>
</main>
"""
    return out + page_end(L)

def p_locations(L):
    cards = "".join(store_card(st, L, "h2") for st in STORES)
    out = head("locations", L, ("فروعنا | SNAKD سناكد" if L == "ar" else "Locations | SNAKD"),
               ("زور شباك سناكد في الرياض واستلم طلبك." if L == "ar" else "Visit the SNAKD window in Riyadh and pick up your order.")) + header("locations", L)
    out += f"""<main id="main">
<div class="wrap page-head"><p class="kicker">{t('find_kicker', L)}</p><h1 class="display">{t('loc_title', L)}</h1><p class="lead">{t('loc_lead', L)}</p></div>
<section style="padding-top:28px"><div class="wrap" style="display:grid;gap:24px">{cards}</div></section>
<section class="red partners-sec"><div class="wrap">
<div class="sec-head"><div><p class="kicker">{t('order_kicker', L)}</p><h2 class="display">{t('order_title', L)}</h2></div></div>
{partner_tiles(L)}</div></section>
</main>
"""
    return out + page_end(L)

def p_about(L):
    a = C["about"]
    badges = "".join(f'<span class="badge">{E(loc(b, L))}</span>' for b in a["badges"])
    out = head("about", L, ("عن سناكد | SNAKD" if L == "ar" else "About | SNAKD"), t("about_who", L)) + header("about", L)
    out += f"""<main id="main">
<div class="wrap page-head"><p class="kicker">{t('kicker', L)}</p><h1 class="display">{t('about_title', L)}</h1><p class="lead">{t('about_who', L)}</p></div>
<section style="padding-top:32px"><div class="wrap split">
<div class="img"><img src="/img/caramel-popcorn-960.webp" srcset="/img/caramel-popcorn-480.webp 480w, /img/caramel-popcorn-960.webp 960w" sizes="(max-width:860px) 100vw, 560px" width="960" height="960" fetchpriority="high" alt="{'علبة فشار سناكد عليها مانيفستو سناكد' if L == 'ar' else 'SNAKD popcorn box printed with the SNAKD manifesto'}"></div>
<div><p class="kicker">{E(loc(a['kicker'], L))}</p><h2 class="quote" style="color:var(--black)">{E(loc(a['title'], L))}</h2><p class="lead">{E(loc(a['body'], L))}</p>
<div class="badges">{badges}</div></div>
</div></section>
<section class="red"><div class="wrap"><p class="quote">{E(loc(a['share'], L))}</p>
<p class="display" style="font-size:clamp(28px,4vw,44px);margin-top:28px">{t('hero_1', L)} {t('hero_2', L)}</p>
<div class="ctas" style="margin-top:28px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" style="background:var(--black);color:var(--white)" href="{url('order', L)}" data-order>{t('order_now', L)} <span class="arrow"><svg class="ico" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
<a class="btn btn-line" style="color:var(--white)" href="{url('menu', L)}">{t('explore', L)}</a></div></div></section>
<section><div class="wrap"><div class="sec-head"><div><p class="kicker">{t('follow_kicker', L)}</p><h2 class="display">{t('follow_title', L)}</h2></div></div><div class="social">{social_block(L)}</div></div></section>
</main>
"""
    return out + page_end(L)

def p_privacy(L):
    secs = "".join(f"<h2>{E(h)}</h2><p>{E(p)}</p>" for h, p in T["privacy"][0 if L == "ar" else 1])
    out = head("privacy", L, ("الخصوصية | SNAKD سناكد" if L == "ar" else "Privacy | SNAKD"),
               ("كيف يتعامل موقع سناكد مع بياناتك." if L == "ar" else "How the SNAKD website handles your data.")) + header("privacy", L)
    out += f"""<main id="main"><div class="wrap page-head"><h1 class="display">{t('privacy_title', L)}</h1></div>
<section style="padding-top:16px"><div class="wrap prose">{secs}<p><a href="mailto:{S['email']}" class="num">{S['email']}</a></p>
<p class="muted" style="font-size:13px">{'آخر تحديث: 7 ديسمبر 2026' if L == 'ar' else 'Last updated: 7 December 2026'}</p></div></section></main>
"""
    return out + page_end(L)


SV_Q = [
    ("q1", ("كيف عرفت عن سناكد؟", "How did you hear about SNAKD?"), [
        ("Social media", "التواصل الاجتماعي", "Social media"), ("Delivery apps", "تطبيقات التوصيل", "Delivery apps"),
        ("Friends or family", "الأصدقاء أو العائلة", "Friends or family"), ("Saw the store", "شفت الفرع", "Saw the store"),
        ("Advertisement", "إعلان", "An advertisement"), ("Other", "أخرى", "Other")]),
    ("q2", ("كيف تقيّم جودة وطعم الأكل؟", "How would you rate the taste and quality of our food?"), "rating"),
    ("q3", ("كيف تشوف قيمة الوجبات مقابل السعر؟", "How would you rate our value for money?"), "rating"),
    ("q4", ("كيف كانت تجربتك مع الطلب أو زيارة الفرع؟", "How was your ordering or store experience?"), "rating"),
    ("q5", ("وش أكثر شيء ودك نضيفه أو نطوره؟", "What would you most like us to introduce or improve?"), [
        ("New meals", "وجبات جديدة", "New meals"), ("New sauces & flavours", "صوصات ونكهات جديدة", "New sauces and flavours"),
        ("Sharing meals", "وجبات مشاركة", "Sharing meals"), ("Offers & bundles", "عروض وباقات", "Offers and bundles"),
        ("Store experience & service", "تجربة الفرع والخدمة", "Store experience and service"), ("Other", "أخرى", "Other")]),
    ("q6", ("من 0 إلى 10، قد إيش ممكن تنصح أحد يجرب سناكد؟", "How likely are you to recommend SNAKD to a friend?"), "nps"),
]
SV_RATING = [("Excellent", "ممتاز", "Excellent"), ("Very good", "جيد جداً", "Very good"), ("Good", "جيد", "Good"),
             ("Fair", "مقبول", "Fair"), ("Needs improvement", "يحتاج تحسين", "Needs improvement"), ("Haven't tried", "ما جربت سناكد", "I haven't tried SNAKD")]

def survey_section(L):
    if not SURVEY_ON:
        return ""
    return f"""<section class="sv-invite" aria-labelledby="sv-h">
<div class="wrap"><div class="sv-card">
<div><p class="kicker">{t('sv_kicker', L)}</p><h2 class="display" id="sv-h">{t('sv_title', L)}</h2><p class="lead">{t('sv_lead', L)}</p>
<p class="muted sv-anon">{t('sv_anon', L)}</p></div>
<div class="sv-cta"><span class="sv-big num" aria-hidden="true">6</span><a class="btn btn-red" href="{url('survey', L)}">{t('sv_start', L)} <span class="arrow">{ARROW}</span></a></div>
</div></div>
</section>
"""

def p_survey(L):
    n = len(SV_Q)
    steps = ""
    for k, (qid, q, kind) in enumerate(SV_Q):
        if kind == "rating":
            opts = [(v, a, e) for v, a, e in SV_RATING]
        elif kind == "nps":
            opts = None
        else:
            opts = kind
        if opts:
            body = "".join(f'<label class="opt"><input type="radio" name="{qid}" value="{E(v)}"><span>{E(a if L == "ar" else e)}</span></label>' for v, a, e in opts)
            body = f'<div class="opts-list">{body}</div>'
        else:
            nums = "".join(f'<label class="nps-n"><input type="radio" name="q6" value="{x}"><span class="num">{x}</span></label>' for x in range(11))
            body = (f'<div class="nps" dir="ltr">{nums}</div><div class="nps-ends"><span>{t("sv_low", L)}</span><span>{t("sv_high", L)}</span></div>'
                    f'<label class="opt opt-na"><input type="radio" name="q6" value="N/A"><span>{t("sv_na", L)}</span></label>'
                    f'<label class="sv-c" for="sv-comment">{t("sv_comment", L)}</label><textarea id="sv-comment" name="comment" maxlength="500" rows="3"></textarea>')
        steps += f"""<fieldset class="step" data-step="{k + 1}"{'' if k == 0 else ' hidden'}>
<legend><span class="q-n">{t('sv_step', L)} <span class="num">{k + 1}</span> {t('sv_of', L)} <span class="num">{n}</span></span>{E(loc({'ar': q[0], 'en': q[1]}, L))}</legend>
{body}
</fieldset>"""
    flavours = ("، " if L == "ar" else ", ").join(
        E(loc(i["name"], L)).replace("فشار ", "").replace(" Popcorn", "") for i in ITEMS if i.get("cat") == "popcorn")
    steps += f"""<fieldset class="step step-v" data-step="{n + 1}" data-voucher hidden>
<legend><span class="q-n">{t('vc_one', L)}</span>{t('vc_step', L)}</legend>
<p class="vc-intro">{t('vc_intro', L)}</p>
<p class="vc-flav"><b>{t('vc_flavours', L)}</b> {flavours}</p>
<label class="fld" for="vc-name">{t('vc_name', L)}</label>
<input class="inp" id="vc-name" name="vc_name" type="text" autocomplete="name" maxlength="40" required>
<label class="fld" for="vc-phone">{t('vc_phone', L)}</label>
<input class="inp num" id="vc-phone" name="vc_phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="05XXXXXXXX" dir="ltr" maxlength="16" required>
<label class="chk"><input type="checkbox" id="vc-consent" name="vc_consent"><span>{t('vc_consent', L)}</span></label>
<button type="button" class="linkbtn" id="vc-skip">{t('vc_skip', L)}</button>
</fieldset>"""
    endpoint = "" if PREVIEW and not S.get("survey_endpoint") else S.get("survey_endpoint", "")
    preview_note = f'<p class="notice">{t("sv_preview", L)}</p>' if PREVIEW and not S.get("survey_endpoint") else ""
    out = head("survey", L, ("رأيك يفرق معنا | SNAKD سناكد" if L == "ar" else "Feedback | SNAKD"), t("sv_lead", L)) + header("survey", L)
    out += f"""<main id="main">
<div class="wrap sv-wrap">
<div class="page-head sv-head"><p class="kicker">{t('sv_kicker', L)}</p><h1 class="display">{t('sv_title', L)}</h1><p class="lead">{t('sv_lead', L)}</p>{preview_note}</div>
<form class="survey" id="survey" data-endpoint="{E(endpoint)}" data-lang="{L}" novalidate>
<div class="sv-progress" aria-hidden="true"><span></span></div>
<p class="sr" aria-live="polite" id="sv-live"></p>
<div class="hp" aria-hidden="true"><label>Leave empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
{steps}
<p class="sv-error" id="sv-error" role="alert" hidden></p>
<div class="sv-nav">
<button type="button" class="btn btn-line" id="sv-back" hidden>{t('sv_back', L)}</button>
<button type="button" class="btn btn-red" id="sv-next" data-next="{t('sv_next', L)}" data-send="{t('vc_get', L)}" data-sending="{t('sv_sending', L)}">{t('sv_next', L)} <span class="arrow">{ARROW}</span></button>
</div>
<p class="muted sv-priv">{t('sv_privacy', L)} <a href="{url('privacy', L)}">{T['nav']['privacy'][0 if L == 'ar' else 1]}</a></p>
</form>
<div class="sv-done" id="sv-done" hidden tabindex="-1">
<p class="display sv-done-t">{t('sv_done_t', L)}</p><p class="lead">{t('sv_done', L)}</p>
<div class="ticket" id="vc-card" hidden>
<p class="ticket-k">{t('vc_title', L)}</p>
<p class="ticket-msg" hidden></p>
<p class="ticket-code num" dir="ltr"></p>
<p class="ticket-meta"><span>{t('vc_for', L)} <b></b></span><span>{t('vc_until', L)} <b></b></span></p>
<p class="ticket-show">{t('vc_show', L)}</p>
<p class="muted ticket-shot">{t('vc_shot', L)}</p>
</div>
<p class="lead vc-recent" id="vc-recent" hidden></p>
<div class="ctas"><a class="btn btn-red" href="{url('order', L)}" data-order>{t('order_snakd', L)} <span class="arrow">{ARROW}</span></a><a class="btn btn-line" href="{url('menu', L)}">{t('explore', L)}</a></div>
</div>
<div class="sv-done" id="sv-again" hidden><p class="lead">{t('sv_again', L)}</p><div id="vc-again"></div><div class="ctas"><a class="btn btn-line" href="{url('home', L)}">{T['nav']['home'][0 if L == 'ar' else 1]}</a></div></div>
<template id="sv-msgs"><span data-k="pick">{t('sv_pick', L)}</span><span data-k="err">{t('sv_err', L)}</span><span data-k="retry">{t('sv_retry', L)}</span><span data-k="name">{t('vc_err_name', L)}</span><span data-k="phone">{t('vc_err_phone', L)}</span><span data-k="consent">{t('vc_err_consent', L)}</span><span data-k="existing">{t('vc_existing', L)}</span><span data-k="recent">{t('vc_recent', L)}</span><span data-k="nextlabel">{t('sv_next', L)}</span></template>
</div>
</main>
"""
    return out + page_end(L)


def p_staff(L):
    endpoint = S.get("survey_endpoint", "")
    out = head("staff", L, ("كود الفشار | SNAKD سناكد" if L == "ar" else "Popcorn code | SNAKD"), t("st_lead", L))
    out = out.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">', 1)
    out += header("staff", L)
    msgs = "".join(f'<span data-k="{k}">{t("st_" + k, L)}</span>' for k in
                   ["valid", "done", "used", "expired", "nf", "badpin", "locked", "nopin", "net", "redeem", "confirm", "name", "phone", "on", "until_l", "src", "srcgames", "srcshop"] if ("st_" + k) in T)
    out += f"""<main id="main">
<div class="wrap sv-wrap">
<div class="page-head sv-head"><h1 class="display">{t('st_title', L)}</h1><p class="lead">{t('st_lead', L)}</p></div>
<form class="staff" id="staff" data-endpoint="{E(endpoint)}" data-lang="{L}" novalidate>
<div id="st-pin-box">
<label class="fld" for="st-pin">{t('st_pin', L)}</label>
<input class="inp num" id="st-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="12" dir="ltr">
</div>
<label class="fld" for="st-code">{t('st_code', L)}</label>
<div class="st-code" dir="ltr"><span class="num">SNK-</span><input class="inp num" id="st-code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" required></div>
<button type="submit" class="btn btn-red st-go" id="st-check">{t('st_check', L)}</button>
<div class="st-res" id="st-res" role="status" aria-live="polite" hidden></div>
<button type="button" class="btn btn-red st-go" id="st-redeem" data-a="{t('st_redeem', L)}" data-b="{t('st_confirm', L)}" hidden>{t('st_redeem', L)}</button>
<p class="st-ask muted" id="st-ask" hidden>{t('st_ask', L)}</p>
<button type="button" class="linkbtn" id="st-forget" hidden>{t('st_forget', L)}</button>
</form>
<template id="st-msgs">{msgs}<span data-k="until">{t('vc_until', L)}</span></template>
</div>
</main>
"""
    return out + page_end(L)



GAMES = [
    {"id": "run", "sprite": "run", "theme": "dark",
     "name": ("ركضة سناكد", "SNAKD RUN"),
     "tag": ("اركض في الرياض من المروج لطريق الملك فهد، ولمّ البوب كورن!", "Run through Riyadh, from Al Muruj to King Fahd Road, and grab the popcorn!"),
     "meta": ("30 مستوى · جائزة", "30 levels · prize"), "levels": True,
     "help": ("اضغط على الشاشة أو المسافة أو ↑ للقفز. اضغط مطوّل لقفزة أعلى.", "Tap, Space or ↑ to jump. Hold for a higher jump.")},
    {"id": "catch", "sprite": "bucket", "theme": "gold",
     "name": ("لمّ البوب كورن", "Catch the Popcorn"),
     "tag": ("30 مستوى، كل واحد 30 ثانية. وصّل الهدف وانتبه من المحروق!", "30 levels of 30 seconds. Hit the target and dodge the burnt ones."),
     "meta": ("30 مستوى · جائزة", "30 levels · prize"), "levels": True,
     "help": ("حرّك سناكد بإصبعك أو بالأسهم ← →. البوب كورن الذهبي بـ3 نقاط، والمحروق ينقص 5.", "Drag or use ← → to move SNAKD. Golden popcorn is worth 3, burnt costs 5.")},
    {"id": "xo", "sprite": "gamer", "theme": "red",
     "name": ("تحدّى سناكد", "Beat the Boss — XO"),
     "tag": ("سناكد الحكم، وأنت المتحدي. خلنا نشوف مستواك!", "SNAKD hosts, you challenge. Let's see what you've got."),
     "meta": ("ضد سناكد أو مع خويك · للمتعة", "Vs SNAKD or a friend · just for fun"),
     "help": ("اضغط على أي مربع عشان تلعب. ثلاثة على خط واحد وتفوز.", "Tap a square to play. Three in a row wins.")},
    {"id": "shop", "sprite": "exp-yum", "theme": "gold", "server": True, "shopprog": True,
     "name": ("محلك سناكد", "My SNAKD Shop"),
     "tag": ("افتح محلك سناكد الخاص: صمّمه، اختر المنيو والأسعار، طوّر الوصفات ووظّف فريقك.", "Open your own SNAKD shop: design it, set the menu and prices, upgrade recipes and hire your team."),
     "meta": ("لعبة محل · جائزة", "Shop game · prize"), "prize": ("🍿 فشار مجاني عند المستوى 15", "🍿 Free popcorn at shop level 15"),
     "help": ("اسحب لتحريك المحل، وكبّر بإصبعين أو بالأزرار. اضغط ✨ لتنظيف الطاولات. محلك ينحفظ على جوالك.", "Drag to look around, pinch or use the buttons to zoom. Tap ✨ to clean tables. Your shop is saved on your phone.")}
]
G_T = {
    "kicker": ("الألعاب", "Games"),
    "title": ("العب مع سناكد", "Play with SNAKD"),
    "lead": ("جاهز تتحدى سناكد؟ خلّص الـ30 مستوى في ركضة سناكد أو لمّ البوب كورن، أو وصّل محلك سناكد للمستوى 15، واربح فشار مجاني من شباك سناكد المروج.", "Ready to take on SNAKD? Finish all 30 levels of SNAKD RUN or Catch the Popcorn, or grow your SNAKD shop to level 15, and win a free popcorn at the SNAKD Al Muruj window."),
    "play": ("يلا نلعب", "Let's play"),
    "best": ("أفضل نتيجة", "Your best"),
    "back": ("كل الألعاب", "All games"),
    "more": ("جولة في لعبة ثانية؟", "Fancy another game?"),
    "loading": ("لحظة، نجهّز اللعبة…", "Getting the game ready…"),
    "nojs": ("الألعاب تحتاج JavaScript.", "The games need JavaScript."),
    "sound": ("الصوت", "Sound"),
    "note": ("بدون تسجيل. تقدمك ينحفظ على جوالك، وتقدر تفتح 6 مستويات جديدة كل يوم.", "No sign-up. Progress is saved on your phone, and you can unlock 6 new levels a day."),
    "shoplv": ("مستوى محلك", "Your shop level"),
    "prog": ("التقدم", "Progress"), "prize": ("🍿 فشار مجاني بعد المستوى 30", "🍿 Free popcorn after level 30"),
}
def gt(k, L): return G_T[k][0 if L == "ar" else 1]
def gl(g, k, L): return g[k][0 if L == "ar" else 1]

def gfoot(g, L):
    if g.get("levels"): return f'<span class="gc-prog" data-prog="{g["id"]}" hidden>{gt("prog", L)} <i><b></b></i> <b class="num"></b></span>'
    if g.get("shopprog"): return f'<span class="gc-best" data-shop hidden>{gt("shoplv", L)} <b class="num"></b></span>'
    return f'<span class="gc-best" data-best="{g["id"]}" hidden>{gt("best", L)}: <b class="num"></b></span>'

def p_games(L):
    out = head("games", L, (f"{gt('title', L)} | SNAKD سناكد" if L == "ar" else f"{gt('title', L)} | SNAKD"), gt("lead", L)) + header("games", L)
    cards = ""
    for k, g in enumerate(GAMES):
        cards += f"""<li class="gcard gc-{g['theme']}">
<a class="gc-link" href="{url('game-' + g['id'], L)}">
<span class="gc-art" aria-hidden="true"><span class="gc-burst"></span><img src="/img/mascot/{g['sprite']}.webp" alt="" width="180" height="180" loading="{'eager' if k == 0 else 'lazy'}" decoding="async"></span>
<span class="gc-body"><span class="gc-n num">0{k + 1}</span><span class="gc-meta">{gl(g, 'meta', L)}</span>
<span class="gc-title">{gl(g, 'name', L)}</span><span class="gc-tag">{gl(g, 'tag', L)}</span>
{f'<span class="gc-prize">{gl(g, "prize", L) if g.get("prize") else gt("prize", L)}</span>' if g.get("levels") or g.get("prize") else ""}
<span class="gc-foot">{gfoot(g, L)}<span class="btn btn-red gc-play">{gt('play', L)} <span class="arrow">{ARROW}</span></span></span></span>
</a></li>"""
    out += f"""<main id="main" class="g-main">
<section class="g-hero"><div class="wrap g-hero-in">
<div class="g-hero-txt"><p class="kicker">{gt('kicker', L)}</p><h1 class="display">{gt('title', L)}</h1><p class="lead">{gt('lead', L)}</p><p class="muted g-note">{gt('note', L)}</p></div>
<div class="g-hero-art" aria-hidden="true"><span class="g-hero-glow"></span><img src="/img/mascot/hero.webp" srcset="/img/mascot/hero-sm.webp 282w, /img/mascot/hero.webp 565w" sizes="(max-width:760px) 220px, 340px" width="565" height="584" alt="" fetchpriority="high"></div>
</div></section>
<section class="g-list-sec"><div class="wrap"><ul class="g-list">{cards}</ul></div></section>
</main>
"""
    return out + page_end(L)

def p_game(L, gid):
    g = next(x for x in GAMES if x["id"] == gid)
    name = gl(g, "name", L)
    out = head("game-" + gid, L, f"{name} | SNAKD" + (" سناكد" if L == "ar" else ""), gl(g, "tag", L)) + header("game-" + gid, L)
    others = "".join(f'<a class="g-other gc-{o["theme"]}" href="{url("game-" + o["id"], L)}"><img src="/img/mascot/{o["sprite"]}.webp" alt="" width="64" height="64" loading="lazy"><span>{gl(o, "name", L)}</span></a>' for o in GAMES if o["id"] != gid)
    out += f"""<main id="main" class="g-main g-play-page">
<div class="wrap g-wrap">
<div class="g-top"><a class="g-back" href="{url('games', L)}"><span class="arrow back">{ARROW}</span> {gt('back', L)}</a>
<button type="button" class="g-sound" id="g-sound" aria-pressed="false" aria-label="{gt('sound', L)}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="on" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="off" d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
<h1 class="display g-h1">{name}</h1>
<div class="g-stage g-{gid}" id="g-stage" data-game="{gid}" data-endpoint="{E(S.get('survey_endpoint', '')) if g.get('levels') or g.get('server') else ''}" data-order-url="{url('order', L)}" data-url="{SITE}{url('game-' + gid, L)}">
<div class="g-loading" id="g-loading"><span class="g-spin" aria-hidden="true"></span>{gt('loading', L)}</div>
<noscript><p class="g-nojs">{gt('nojs', L)}</p></noscript>
</div>
<p class="g-help">{gl(g, 'help', L)}</p>
<div class="g-more"><p class="kicker">{gt('more', L)}</p><div class="g-others">{others}</div></div>
</div>
</main>
"""
    return out + page_end(L)

BUILDERS = {"home": p_home, "menu": p_menu, "order": p_order, "locations": p_locations, "about": p_about, "privacy": p_privacy, "survey": p_survey, "staff": p_staff,
            "games": p_games, "game-xo": lambda L: p_game(L, "xo"), "game-catch": lambda L: p_game(L, "catch"), "game-run": lambda L: p_game(L, "run"), "game-shop": lambda L: p_game(L, "shop")}

def main():
    written = []
    pages = [p for p in PAGES if (p not in ("survey", "staff") or SURVEY_ON) and (p not in GAME_PAGES or GAMES_ON)]
    if not SURVEY_ON:  # never leave a survey page online without a working endpoint
        for d in (ROOT / "survey", ROOT / "en" / "survey", ROOT / "staff", ROOT / "en" / "staff"):
            if (d / "index.html").exists():
                (d / "index.html").unlink(); d.rmdir()
    if not GAMES_ON:
        import shutil
        for d in (ROOT / "games", ROOT / "en" / "games"):
            if d.exists():
                shutil.rmtree(d)
    for L in ("ar", "en"):
        for p in pages:
            rel = url(p, L).lstrip("/") + "index.html"
            path = ROOT / rel
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(BUILDERS[p](L), encoding="utf-8")
            written.append(rel)
    urls = "".join(
        f'<url><loc>{SITE}{url(p, L)}</loc>'
        f'<xhtml:link rel="alternate" hreflang="ar" href="{SITE}{url(p, "ar")}"/>'
        f'<xhtml:link rel="alternate" hreflang="en" href="{SITE}{url(p, "en")}"/></url>\n'
        for L in ("ar", "en") for p in pages if p != "staff")
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + urls + "</urlset>\n", encoding="utf-8")
    print("Built", len(written), "pages + sitemap.xml", "(preview)" if PREVIEW else "", "survey:", "on" if SURVEY_ON else "hidden")

if __name__ == "__main__":
    main()
