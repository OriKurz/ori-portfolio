// =========================================
// האתר כרגע באנגלית בלבד: אין החלפת שפות בכפתורים.
// ה-hover הוורוד של הכפתורים נעשה ב-CSS, ובטלפון נגיעה אחת מובילה ישר לעמוד.
// =========================================

// האם הלחיצה האחרונה הייתה באצבע או בעכבר (בר האינדקס משתמש בזה)
let lastPointerType = "mouse";

window.addEventListener("pointerdown", function (event) {
  lastPointerType = event.pointerType;
}, true);

// בטלפון (Safari באייפון) מצב הלחיצה (:active) מופיע רק אם יש מאזין לנגיעה בעמוד
document.addEventListener("touchstart", function () {}, { passive: true });

// =========================================
// הפונטים של הטקסט (PP Telegraf Regular ו-UltraBold): מחכים שהם באמת נטענו.
// document.fonts.ready לבד יכול להיגמר מוקדם מדי, לפני שהדפדפן ביקש אותם,
// ולכן מבקשים אותם במפורש. ההופעה של השורות והסרטונים מחכים לזה
// =========================================

const textFontsReady = document.fonts && document.fonts.load
  ? Promise.all([
    document.fonts.load('400 1em "PP Telegraf"'),
    document.fonts.load('800 1em "PP Telegraf"'),
  ]).then(function () { return document.fonts.ready; }, function () {})
  : Promise.resolve();

// =========================================
// הסרטונים בעמודי הפרויקטים (data-src): לא מתחילים לרדת לפני שהפונטים נטענו,
// כדי שהטקסט יופיע ראשון. אחר כך כל סרטון מתחיל לרדת כשהוא במסך, או בערך מסך אחד מתחתיו.
// אחרי שהוא נטען הוא מתנהג כרגיל (autoplay, muted, loop, playsinline מה-HTML).
// data-preload: ה-preload שלו אחרי שהוא מתחיל (בלי: ברירת המחדל של הדפדפן)
// =========================================

const lazyVideos = document.querySelectorAll("video[data-src]");

if (lazyVideos.length) {
  // האזור שבו הסרטון נגלל: במחשב העמודה של הגריד נגללת בתוך עצמה, במובייל כל העמוד
  const scrollAreaOf = function (element) {
    for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      const overflow = getComputedStyle(parent).overflowY;
      if ((overflow === "auto" || overflow === "scroll") && parent.scrollHeight > parent.clientHeight) return parent;
    }
    return null;
  };

  const loadVideo = function (video) {
    if (!video.dataset.src) return;
    // אם סקריפט אחר כבר ביקש להוריד אותו (למשל הנגן של The Perfect Crime), לא משנים
    if (video.preload === "none") {
      if (video.dataset.preload) video.preload = video.dataset.preload;
      else video.removeAttribute("preload");
    }
    video.src = video.dataset.src;
    delete video.dataset.src;
    if (video.autoplay) {
      const playing = video.play();
      if (playing) playing.catch(function () {});
    }
  };

  textFontsReady.then(function () {
    if (!("IntersectionObserver" in window)) {
      lazyVideos.forEach(loadVideo);
      return;
    }
    lazyVideos.forEach(function (video) {
      const observer = new IntersectionObserver(function (entries) {
        if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
        observer.disconnect();
        loadVideo(video);
      }, { root: scrollAreaOf(video), rootMargin: "0px 0px 100% 0px" });
      observer.observe(video);
    });
  });
}

// =========================================
// בר האינדקס בעמוד מבואה לפרויקט: כל כדור הוא פרויקט.
// בכל רגע רק כדור אחד פתוח ומורחב לפס עם שם הפרויקט.
// בטעינה The Perfect Crime נפתח אחרי השהיה קצרה. hover על כדור אחר פותח אותו,
// וכשהעכבר יוצא מהבר חוזרים ל-The Perfect Crime. בטלפון: נגיעה בכדור פותחת אותו.
// =========================================

const indexBar = document.querySelector(".index-bar");

if (indexBar) {
  const projectBalls = indexBar.querySelectorAll("button.index-ball");
  const defaultBall = indexBar.querySelector("[data-default]");
  const openDelay = 600; // כמה זמן (מילישניות) מחכים בטעינה לפני שהפס נפתח

  // פותח כדור אחד וסוגר את כל השאר
  function openBall(ball) {
    projectBalls.forEach(function (other) {
      other.classList.toggle("is-open", other === ball);
    });
  }

  // מודד את השם של כל כדור, כדי שהפס ייפתח בדיוק לרוחב שלו
  function measureBallNames() {
    projectBalls.forEach(function (ball) {
      const label = ball.querySelector(".index-ball-label");
      ball.style.setProperty("--label-width", Math.ceil(label.getBoundingClientRect().width) + "px");
    });
  }

  projectBalls.forEach(function (ball) {
    // עכבר או מקלדת: הכדור שעליו עומדים נפתח
    ball.addEventListener("pointerenter", function (event) {
      if (event.pointerType === "mouse") openBall(ball);
    });
    ball.addEventListener("focus", function () {
      openBall(ball);
    });
    // טלפון: נגיעה פותחת את הכדור
    ball.addEventListener("click", function () {
      if (lastPointerType === "touch") openBall(ball);
    });
  });

  // העכבר יצא מהבר: חוזרים לפרויקט של העמוד
  indexBar.addEventListener("pointerleave", function (event) {
    if (event.pointerType === "mouse") openBall(defaultBall);
  });

  // אחרי שהפונטים נטענו (אחרת המדידה לא מדויקת): מודדים, ואז הפס של העמוד נפתח
  document.fonts.ready.then(function () {
    measureBallNames();
    setTimeout(function () {
      if (!indexBar.querySelector(".is-open")) openBall(defaultBall);
    }, openDelay);
  });

  // גודל המשבצת משתנה עם החלון, אז מודדים מחדש
  window.addEventListener("resize", measureBallNames);
}

// =========================================
// הפולרויד ב-Say Hi: נדחף כמו דף נייר כבד שנעוץ בנקודה אחת.
// נקודת הציר היא הפינה העליונה הגבוהה יותר של התמונה (--photo-pivot-x, ראו .photo ב-styles.css).
// הטווח של הנדנוד מ-styles.css (--photo-swing-direction, --photo-swing-max). התמונה נשארת
// כולה בתוך המסך, ולא נוגעת בטקסט (data-photo-obstacle: הכותרת, השורה שמתחתיה והטורים ברצועה הכתומה).
// אם יש בעמוד ORI KURZ, הנקודה הכי גבוהה שלה עולה לכל היותר קצת מעל הקצה העליון של ה-Z.
// בקצה הטווח היא נעצרת ברכות וחוזרת קצת אחורה.
// אין קפיץ: התמונה נשארת בזווית שאליה נדחפה, ורק דחיפה נוספת מזיזה אותה.
// =========================================

const photo = document.querySelector(".photo");

if (photo) {
  // הגדרות כלליות
  const edgeSlowdown = 3;    // ליד הקצה של הטווח התמונה מאטה בהדרגה (גדול יותר = עוצרת קרוב יותר לקצה)
  const edgeZone = 5;        // באזור הזה (מעלות) לפני הזווית המקסימלית, התמונה חוזרת אחורה ברכות
  const edgeReturn = 2;      // מהירות החזרה: כמה מעלות לשנייה, לכל מעלה בתוך האזור
  const aboveZ = 0.1;        // כמה (במשבצות) התמונה יכולה לעלות מעל הקצה העליון של ה-Z
  const pushDuration = 60;   // כמה זמן (מילישניות) כל תנועת עכבר ממשיכה לדחוף
  const newPushAfter = 250;  // הפסקה (מילישניות) שאחריה תנועת עכבר נחשבת דחיפה חדשה
  const softStopSpeed = 6;   // מתחת למהירות הזאת החיכוך נחלש (עד שליש), כדי שהעצירה תהיה רכה
  const tapPush = 12;        // דחיפה קטנה מנגיעה בטלפון (מעלות לשנייה)
  const touchSensitivity = 9; // בטלפון החלקת אצבע דוחפת פי כמה יותר חזק מהעכבר
  const tempo = 1.3;         // קצב התנועה: 1 = הקצב המקורי, 1.3 = מהיר ב-30% (אותן זוויות, בפחות זמן)

  // סוגי דחיפה. כל דחיפה חדשה מקבלת סוג אחר, כדי שהתנועה לא תרגיש חוזרת.
  // strength: כמה חזק תנועת העכבר דוחפת
  // buildUp:  כמה זמן (שניות) לוקח לנייר "להיגרר" אחרי היד. גדול = כבד ואיטי
  // glide:    כמה זמן (שניות) הנייר ממשיך לגלוש אחרי שהיד עוזבת
  // friction: חיכוך קבוע (מעלות לשנייה בשנייה) שעוצר את הגלישה
  const pushTypes = [
    { name: "heavy-slide", strength: 0.38, buildUp: 0.30, glide: 0.80, friction: 5 },
    { name: "firm-shove",  strength: 0.50, buildUp: 0.16, glide: 0.45, friction: 9 },
    { name: "soft-nudge",  strength: 0.26, buildUp: 0.38, glide: 0.35, friction: 4 },
    { name: "lazy-drift",  strength: 0.32, buildUp: 0.50, glide: 1.10, friction: 2.5 },
  ];

  // הדחיפה בטלפון: עדינה, עם גלישה קצרה
  const tapType = pushTypes[2];

  // מי שביקש במחשב צמצום תנועה: לא מזיזים את התמונה
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let angle = 0;          // הזווית הנוספת עכשיו (מעלות). נשמרת בין דחיפות
  let speed = 0;          // מהירות הסיבוב (מעלות לשנייה)
  let handSpeed = 0;      // המהירות שהיד "רוצה" לתת לנייר
  let pushUntil = 0;      // עד מתי היד עדיין דוחפת
  let lastPushTime = -Infinity;
  let pushType = pushTypes[0];
  let typeBag = [];       // הסוגים שעוד לא השתמשנו בהם בסבב הנוכחי
  let lastPointer = null; // המיקום והזמן האחרונים של העכבר
  let frame = null;       // מספר הפריים של האנימציה (null = האנימציה עצרה)
  let lastFrameTime = 0;

  // בוחר את סוג הדחיפה הבא: כל הסוגים בסדר אקראי, ואף פעם לא אותו סוג פעמיים ברצף
  function nextPushType() {
    if (typeBag.length === 0) {
      typeBag = pushTypes.slice().sort(function () { return Math.random() - 0.5; });
      if (typeBag[0] === pushType) {
        typeBag.push(typeBag.shift());
      }
    }
    return typeBag.shift();
  }

  // האם התמונה כולה בתוך המסך בזווית נוספת angleToCheck.
  // screen: הגבולות (ברירת מחדל: החלון)
  function fitsOnScreen(photoBox, angleToCheck, screen) {
    const area = screen || { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight };
    return photoCorners(photoBox, angleToCheck).every(function (corner) {
      return corner.x >= area.left && corner.x <= area.right && corner.y >= area.top && corner.y <= area.bottom;
    });
  }

  // ארבע הפינות של התמונה במסך, בזווית נוספת angleToCheck.
  // photoBox.left: איפה הצלע השמאלית של התמונה ביחס לנקודת הציר (0, או מינוס הרוחב כשהציר בימין)
  function photoCorners(photoBox, angleToCheck) {
    const radians = ((photoBox.tilt + angleToCheck) * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const left = photoBox.left;
    const right = photoBox.left + photoBox.width;
    return [[left, 0], [right, 0], [right, photoBox.height], [left, photoBox.height]].map(function (corner) {
      return { x: photoBox.pivotX + corner[0] * cos - corner[1] * sin, y: photoBox.pivotY + corner[0] * sin + corner[1] * cos };
    });
  }

  // האם התמונה בזווית נוספת angleToCheck לא נוגעת באף אחד מהמלבנים (rects).
  // שני מלבנים לא נוגעים זה בזה אם יש כיוון שבו ההטלות שלהם לא חופפות:
  // בודקים את הכיוונים של הצלעות של שניהם (המלבן הישר: אופקי ואנכי)
  function clearOf(rects, photoBox, angleToCheck) {
    const corners = photoCorners(photoBox, angleToCheck);
    const axes = [{ x: 1, y: 0 }, { x: 0, y: 1 },
      { x: corners[1].x - corners[0].x, y: corners[1].y - corners[0].y },
      { x: corners[3].x - corners[0].x, y: corners[3].y - corners[0].y }];
    return rects.every(function (rect) {
      const rectCorners = [{ x: rect.left, y: rect.top }, { x: rect.right, y: rect.top },
        { x: rect.right, y: rect.bottom }, { x: rect.left, y: rect.bottom }];
      return axes.some(function (axis) {
        const project = function (point) { return point.x * axis.x + point.y * axis.y; };
        const photoSpan = corners.map(project);
        const rectSpan = rectCorners.map(project);
        return Math.max.apply(null, photoSpan) <= Math.min.apply(null, rectSpan) ||
          Math.max.apply(null, rectSpan) <= Math.min.apply(null, photoSpan);
      });
    });
  }

  // הנקודה הכי גבוהה של התמונה (y במסך) בזווית נוספת angleToCheck
  function highestPoint(photoBox, angleToCheck) {
    return Math.min.apply(null, photoCorners(photoBox, angleToCheck).map(function (corner) { return corner.y; }));
  }

  // הגבול העליון של התמונה: קצת מעל הקצה העליון של האות Z (גובה אות גדולה ב-Telegraf: 0.665em).
  // אם התמונה כבר בעיצוב מעל הקו הזה (במחשב), אין גבול כזה
  function topLimit(photoBox) {
    const letterZ = document.querySelector(".home-letter--z");
    if (!letterZ) return -Infinity;
    const box = letterZ.getBoundingClientRect();
    const capHeight = 0.665 * parseFloat(getComputedStyle(letterZ).fontSize);
    const limit = box.top + box.height / 2 - capHeight / 2 - aboveZ * box.height;
    return highestPoint(photoBox, 0) >= limit ? limit : -Infinity;
  }

  // הטווח המותר של הזווית הנוספת (מהזווית בעיצוב): לפי הכיוון והזווית המקסימלית מ-styles.css,
  // עד הזווית שבה פינה של התמונה הייתה יוצאת מהמסך, נוגעת בטקסט או עולה מעל הגבול שליד ה-Z.
  // כשהנדנוד לשני הצדדים, הזווית המקסימלית זהה בשניהם (הקטנה מביניהם).
  // טקסט שהתמונה כבר נוגעת בו בזווית שבעיצוב לא נבדק, ומסך קטן מדי מתרחב עד המקום שלה בעיצוב,
  // כדי שהיא עדיין תתנדנד
  // soft: באיזה קצה פועל הקפיץ הרך (לא בזווית שבעיצוב, כשהנדנוד רק לכיוון אחד).
  // נמדד מחדש כשגודל החלון משתנה
  function measureSwingRange() {
    const styles = getComputedStyle(photo);
    const direction = parseFloat(styles.getPropertyValue("--photo-swing-direction")) || 0;
    const max = parseFloat(styles.getPropertyValue("--photo-swing-max")) || 0;
    const photoBox = getPhotoGeometry();
    const limit = topLimit(photoBox);
    // הטקסט עצמו (ולא הקופסה שלו, שיכולה להיות צרה או רחבה ממנו).
    // data-photo-obstacle="caps" (כותרת של שורה אחת באותיות גדולות): רק האותיות, מהקצה העליון
    // שלהן עד הבסיס, ולא כל גובה השורה. ב-Telegraf (מדדי hhea: 760/200) גובה אות גדולה 0.665em
    const obstacles = Array.from(document.querySelectorAll("[data-photo-obstacle]"), function (element) {
      const range = document.createRange();
      range.selectNodeContents(element);
      const box = range.getBoundingClientRect();
      if (element.dataset.photoObstacle !== "caps") return box;
      const fontSize = parseFloat(getComputedStyle(element).fontSize);
      const baseline = box.top + (box.height - 0.96 * fontSize) / 2 + 0.76 * fontSize;
      return { left: box.left, right: box.right, top: baseline - 0.665 * fontSize, bottom: baseline };
    }).filter(function (rect) {
      return clearOf([rect], photoBox, 0);
    });
    const restCorners = photoCorners(photoBox, 0);
    const screen = {
      left: Math.min(0, Math.min.apply(null, restCorners.map(function (c) { return c.x; }))),
      right: Math.max(window.innerWidth, Math.max.apply(null, restCorners.map(function (c) { return c.x; }))),
      top: Math.min(0, Math.min.apply(null, restCorners.map(function (c) { return c.y; }))),
      bottom: Math.max(window.innerHeight, Math.max.apply(null, restCorners.map(function (c) { return c.y; }))),
    };
    function allowed(angleToCheck) {
      return fitsOnScreen(photoBox, angleToCheck, screen) && highestPoint(photoBox, angleToCheck) >= limit &&
        clearOf(obstacles, photoBox, angleToCheck);
    }
    let low = 0;
    let high = 0;
    while (direction <= 0 && low > -max && allowed(low - 0.5)) low -= 0.5;
    while (direction >= 0 && high < max && allowed(high + 0.5)) high += 0.5;
    if (direction === 0) {
      const both = Math.min(-low, high);
      low = -both;
      high = both;
    }
    return { low: low, high: high, softLow: direction <= 0, softHigh: direction >= 0 };
  }

  // מחשב איפה נמצאת התמונה במסך: נקודת הציר, הגודל וההטיה
  // --photo-pivot-x: הפינה שהתמונה תלויה ממנה (50% = הימנית העליונה, -50% = השמאלית העליונה)
  function getPhotoGeometry() {
    const home = photo.offsetParent.getBoundingClientRect();
    const width = photo.offsetWidth;
    const height = photo.offsetHeight;
    const tilt = parseFloat(getComputedStyle(photo).getPropertyValue("--photo-rotation"));
    const tiltRadians = (tilt * Math.PI) / 180;
    const side = parseFloat(getComputedStyle(photo).getPropertyValue("--photo-pivot-x")) > 0 ? 1 : -1;
    // מרכז התמונה, ומשם חצי רוחב הצידה וחצי גובה "למעלה" בכיוון של ההטיה: הפינה העליונה של הציר
    const centerX = home.left + photo.offsetLeft;
    const centerY = home.top + photo.offsetTop;
    return {
      pivotX: centerX + side * (width / 2) * Math.cos(tiltRadians) + (height / 2) * Math.sin(tiltRadians),
      pivotY: centerY + side * (width / 2) * Math.sin(tiltRadians) - (height / 2) * Math.cos(tiltRadians),
      left: side > 0 ? -width : 0,
      width: width,
      height: height,
      tilt: tilt,
    };
  }

  // בודק אם נקודה במסך נמצאת על התמונה (כולל ההטיה והזווית הנוכחית).
  // בודקים לפי חישוב ולא לפי אירועי עכבר על התמונה, כי הכותרת ORI KURZ
  // נמצאת מעל החלק העליון של התמונה
  function pointOnPhoto(x, y) {
    const photoBox = getPhotoGeometry();
    const radians = (-(photoBox.tilt + angle) * Math.PI) / 180;
    const dx = x - photoBox.pivotX;
    const dy = y - photoBox.pivotY;
    // מסובבים את הנקודה בחזרה, כאילו התמונה ישרה. across: המרחק מהקו האמצעי של התמונה
    const fromLeft = dx * Math.cos(radians) - dy * Math.sin(radians) - photoBox.left;
    const down = dx * Math.sin(radians) + dy * Math.cos(radians);
    return {
      inside: fromLeft >= 0 && fromLeft <= photoBox.width && down >= 0 && down <= photoBox.height,
      across: fromLeft - photoBox.width / 2,
    };
  }

  // בעמוד הבית יש בריכת כדורים (ball-pit.js). במקום שבו כדור מכסה את התמונה,
  // היד דוחפת את הכדור ולא את התמונה. בעמודים בלי כדורים זה תמיד false
  function coveredByBall(x, y) {
    return typeof isUnderBall === "function" && isUnderBall(x, y);
  }

  // צעד אחד של האנימציה. הזמן מוכפל ב-tempo, כך שכל התנועה רצה מהר יותר
  function step(time) {
    const seconds = tempo * Math.min((time - lastFrameTime) / 1000, 1 / 30);
    lastFrameTime = time;
    const handIsPushing = time < pushUntil;

    if (handIsPushing) {
      // היד דוחפת: הנייר הכבד מגיע בהדרגה למהירות של היד
      speed += (handSpeed - speed) * (1 - Math.exp(-seconds / pushType.buildUp));
    } else {
      // היד עזבה: הנייר גולש ומאט בהדרגה (התנגדות האוויר + חיכוך)
      speed *= Math.exp(-seconds / pushType.glide);
      const friction = pushType.friction * seconds * Math.max(0.3, Math.min(1, Math.abs(speed) / softStopSpeed));
      speed = Math.sign(speed) * Math.max(0, Math.abs(speed) - friction);
    }

    // ליד הזווית המקסימלית: כשהיד לא דוחפת, התמונה חוזרת ברכות אל מחוץ לאזור, ונעצרת שם
    const zone = Math.min(edgeZone, (range.high - range.low) / 4);
    const pastHigh = range.softHigh ? Math.max(0, angle - (range.high - zone)) : 0;
    const pastLow = range.softLow ? Math.max(0, range.low + zone - angle) : 0;
    if (!handIsPushing && (pastHigh > 0 || pastLow > 0)) {
      speed = edgeReturn * (pastLow - pastHigh);
    }

    // ליד הקצה של הטווח: ככל שמתקרבים לקצה, המהירות לכיוונו קטנה, בלי קפיצה
    const room = speed > 0 ? range.high - angle : angle - range.low;
    speed = Math.sign(speed) * Math.min(Math.abs(speed), Math.max(0, room) * edgeSlowdown);
    angle += speed * seconds;
    angle = Math.max(range.low, Math.min(range.high, angle));

    // הנייר נעצר (ולא בתוך האזור של הקפיץ): עוצרים את האנימציה, והזווית נשארת כמו שהיא
    if (!handIsPushing && Math.abs(speed) < 0.05 && pastHigh < 0.05 && pastLow < 0.05) {
      speed = 0;
      frame = null;
    } else {
      frame = requestAnimationFrame(step);
    }

    photo.style.setProperty("--photo-swing", angle + "deg");
  }

  // הטווח של הנדנוד. שינוי גודל החלון (וסיבוב המסך) משנה אותו: מחזירים את הזווית לטווח החדש
  let range = measureSwingRange();
  function updateSwingRange() {
    range = measureSwingRange();
    angle = Math.max(range.low, Math.min(range.high, angle));
    photo.style.setProperty("--photo-swing", angle + "deg");
  }
  window.addEventListener("resize", updateSwingRange);
  window.addEventListener("load", updateSwingRange);

  function startAnimation() {
    if (frame) return;
    lastFrameTime = performance.now();
    frame = requestAnimationFrame(step);
  }

  // דוחף את התמונה. turn היא מהירות הסיבוב שהיד נותנת (מעלות לשנייה).
  // אם עברה הפסקה מאז הדחיפה הקודמת, זו דחיפה חדשה עם סוג חדש
  function pushPhoto(turn, now) {
    if (now - lastPushTime > newPushAfter) {
      pushType = nextPushType();
      photo.dataset.push = pushType.name;
    }
    lastPushTime = now;
    // מחלקים ב-tempo כדי שהתנועה המהירה יותר תגיע לאותן זוויות כמו קודם
    handSpeed = (pushType.strength * turn) / tempo;
    pushUntil = now + pushDuration;
    startAnimation();
  }

  // דוחף את התמונה לפי תנועה של היד מהנקודה from אל (x, y).
  // הדחיפה תלויה במהירות ובכיוון התנועה, ובמרחק מנקודת הציר.
  // sensitivity מכפיל את הדחיפה (באצבע היא חזקה יותר)
  function pushFromMovement(from, x, y, now, sensitivity) {
    const seconds = (now - from.time) / 1000;
    if (seconds <= 0) return;
    const photoBox = getPhotoGeometry();
    const speedX = (x - from.x) / seconds;
    const speedY = (y - from.y) / seconds;
    const fromPivotX = x - photoBox.pivotX;
    const fromPivotY = y - photoBox.pivotY;
    // מהירות הסיבוב שהיד נותנת (במעלות לשנייה).
    // תנועה ימינה מתחת לציר מסובבת נגד כיוון השעון, כך שהתחתית זזה ימינה
    const turn = (fromPivotX * speedY - fromPivotY * speedX) / (photoBox.height * photoBox.height);
    pushPhoto(sensitivity * turn * (180 / Math.PI), now);
  }

  // עכבר
  window.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch" || reducedMotion.matches) return;

    const now = performance.now();
    if (lastPointer && pointOnPhoto(event.clientX, event.clientY).inside && !coveredByBall(event.clientX, event.clientY)) {
      pushFromMovement(lastPointer, event.clientX, event.clientY, now, 1);
    }
    lastPointer = { x: event.clientX, y: event.clientY, time: now };
  });

  // טלפון: החלקת אצבע על התמונה דוחפת אותה, כמו העכבר במחשב, אבל ברגישות גבוהה.
  // האירועים "פסיביים" (passive): הם רק מקשיבים ולא משנים את התנהגות הדפדפן
  let lastTouch = null;

  window.addEventListener("touchstart", function (event) {
    const touch = event.touches[0];
    lastTouch = { x: touch.clientX, y: touch.clientY, time: performance.now() };
  }, { passive: true });

  window.addEventListener("touchmove", function (event) {
    const touch = event.touches[0];
    const now = performance.now();
    if (lastTouch && !reducedMotion.matches && pointOnPhoto(touch.clientX, touch.clientY).inside && !coveredByBall(touch.clientX, touch.clientY)) {
      pushFromMovement(lastTouch, touch.clientX, touch.clientY, now, touchSensitivity);
    }
    lastTouch = { x: touch.clientX, y: touch.clientY, time: now };
  }, { passive: true });

  // טלפון: נגיעה בתמונה נותנת דחיפה קטנה אחת, הרחק מהאצבע
  window.addEventListener("pointerdown", function (event) {
    if (event.pointerType !== "touch" || reducedMotion.matches) return;

    const touch = pointOnPhoto(event.clientX, event.clientY);
    if (!touch.inside || coveredByBall(event.clientX, event.clientY)) return;
    pushType = tapType;
    lastPushTime = performance.now();
    speed += touch.across > 0 ? tapPush : -tapPush;
    startAnimation();
  });
}

// =========================================
// עמוד פרויקט מלא: הסרטון בראש החלק הנגלל.
// בטעינה הוא עומד על הפריים הראשון. לחיצה מפעילה אותו עם סאונד,
// לחיצה נוספת עוצרת, ולחיצה אחרי זה ממשיכה מאותה נקודה. הוא רץ בלופ.
// בר ההתקדמות בתחתית מראה איפה אנחנו בסרטון, ואפשר לגרור אותו.
// =========================================

const videoPlayer = document.querySelector(".video-player");

if (videoPlayer) {
  const video = videoPlayer.querySelector("video");
  const progressBar = videoPlayer.querySelector(".video-progress");
  const keyboardStep = 5; // כמה שניות זזים בחץ ימינה / שמאלה על הבר
  let isSeeking = false;  // האם גוררים עכשיו את הבר
  let progressFrame = null;

  // הסרטון לא מעכב את פתיחת הדף: בהתחלה נטען רק המידע הבסיסי (preload="metadata").
  // אחרי שהדף סיים להיטען, הסרטון מתחיל לרדת ברקע, כך שהוא מוכן כשמגיעים אליו
  if (video) {
    const startVideoDownload = function () {
      video.preload = "auto";
    };
    if (document.readyState === "complete") startVideoDownload();
    else window.addEventListener("load", startVideoDownload, { once: true });
  }

  // מפעיל (עם סאונד) או עוצר
  function togglePlay() {
    if (video.paused) {
      video.muted = false;
      video.play().catch(function () {});
    } else {
      video.pause();
    }
  }

  // מעדכן את הבר לפי המיקום בסרטון (ratio: מ-0 עד 1)
  function showProgress(ratio) {
    progressBar.style.setProperty("--progress", ratio);
    progressBar.setAttribute("aria-valuenow", Math.round(ratio * 100));
  }

  function currentRatio() {
    return video.duration ? video.currentTime / video.duration : 0;
  }

  // בזמן שהסרטון רץ: מעדכנים את הבר בכל פריים, כדי שהתנועה תהיה חלקה
  function followProgress() {
    if (!isSeeking) showProgress(currentRatio());
    progressFrame = requestAnimationFrame(followProgress);
  }

  // is-playing מסתיר את משולש ה-Play בזמן שהסרטון רץ
  video.addEventListener("play", function () {
    videoPlayer.classList.add("is-playing");
    if (!progressFrame) followProgress();
  });
  video.addEventListener("pause", function () {
    videoPlayer.classList.remove("is-playing");
    cancelAnimationFrame(progressFrame);
    progressFrame = null;
    showProgress(currentRatio());
  });

  // לחיצה על הסרטון (אבל לא על הבר ולא על כפתור המסך המלא)
  videoPlayer.addEventListener("click", function (event) {
    if (event.target.closest(".video-progress, .video-fullscreen-button")) return;
    togglePlay();
  });

  // מקלדת: Enter או רווח על הסרטון
  videoPlayer.addEventListener("keydown", function (event) {
    if (event.target !== videoPlayer) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      togglePlay();
    }
  });

  // קופץ לנקודה בסרטון לפי מיקום העכבר / האצבע על הבר
  function seekToPointer(event) {
    const box = progressBar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    if (video.duration) video.currentTime = ratio * video.duration;
    showProgress(ratio);
  }

  // גרירה: לוחצים על הבר, וכל עוד לא עוזבים הסרטון זז עם העכבר
  progressBar.addEventListener("pointerdown", function (event) {
    isSeeking = true;
    progressBar.setPointerCapture(event.pointerId);
    videoPlayer.classList.add("is-seeking");
    seekToPointer(event);
  });
  progressBar.addEventListener("pointermove", function (event) {
    if (isSeeking) seekToPointer(event);
  });
  function stopSeeking() {
    isSeeking = false;
    videoPlayer.classList.remove("is-seeking");
  }
  progressBar.addEventListener("pointerup", stopSeeking);
  progressBar.addEventListener("pointercancel", stopSeeking);

  // מקלדת על הבר: חיצים קדימה ואחורה
  progressBar.addEventListener("keydown", function (event) {
    if (!video.duration) return;
    if (event.key === "ArrowRight") video.currentTime = Math.min(video.duration, video.currentTime + keyboardStep);
    else if (event.key === "ArrowLeft") video.currentTime = Math.max(0, video.currentTime - keyboardStep);
    else return;
    event.preventDefault();
    showProgress(currentRatio());
  });

  // ----- מסך מלא -----
  // במחשב (ובאנדרואיד) כל הנגן עובר למסך מלא, עם הבר המעוצב שלנו.
  // זה אותו אלמנט וידאו, אז הסרטון ממשיך מאותה נקודה ובאותו מצב.
  // באייפון אי אפשר להכניס למסך מלא אלמנט שהוא לא וידאו, אז שם
  // משתמשים במסך המלא של הנגן המובנה של הדפדפן.
  const fullscreenButton = videoPlayer.querySelector(".video-fullscreen-button");
  const controlsHideDelay = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--controls-hide-delay"));
  let hideControlsTimer = null;

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement;
  }

  function toggleFullscreen() {
    if (fullscreenElement()) {
      if (document.exitFullscreen) document.exitFullscreen();
      else document.webkitExitFullscreen();
    } else if (videoPlayer.requestFullscreen) {
      videoPlayer.requestFullscreen().catch(function () {});
    } else if (videoPlayer.webkitRequestFullscreen) {
      videoPlayer.webkitRequestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      video.webkitEnterFullscreen(); // אייפון
    }
  }

  fullscreenButton.addEventListener("click", toggleFullscreen);

  // נכנסים או יוצאים (גם ב-Esc): מעדכנים את המחלקה ואת התווית של הכפתור
  function onFullscreenChange() {
    const isFullscreen = fullscreenElement() === videoPlayer;
    videoPlayer.classList.toggle("is-fullscreen", isFullscreen);
    fullscreenButton.setAttribute("aria-label", isFullscreen ? "Exit full screen" : "Full screen");
    showControls();
  }
  document.addEventListener("fullscreenchange", onFullscreenChange);
  document.addEventListener("webkitfullscreenchange", onFullscreenChange);

  // במסך המלא הבר מופיע כשמזיזים את העכבר (או נוגעים), ונעלם אחרי כמה שניות בלי תנועה
  function showControls() {
    videoPlayer.classList.add("is-active");
    clearTimeout(hideControlsTimer);
    hideControlsTimer = setTimeout(function () {
      videoPlayer.classList.remove("is-active");
    }, controlsHideDelay);
  }
  videoPlayer.addEventListener("pointermove", showControls);
  videoPlayer.addEventListener("pointerdown", showControls);
}
// =========================================
// עמוד Say Hi: כדורי יצירת הקשר נעים בחלון כל הזמן.
// כל כדור נע בקו ישר ובמהירות קבועה, ומשנה כיוון רק בשני מקרים:
// כשהוא פוגע בקיר (המסגרת הכתומה), או כשהוא נוגע בכדור אחר.
// אין כוחות מרחוק: כדורים לא משפיעים זה על זה עד שהקצוות שלהם נוגעים,
// ואז הם נהדפים בהתנגשות אלסטית, כמו כדורי ביליארד.
// כשהעכבר מתקרב לכדור (פעם וחצי מהקוטר שלו) הכדור מאט, כדי שיהיה קל לתפוס אותו,
// וכשהעכבר מתרחק הוא חוזר בהדרגה למהירות הרגילה. ההאטה משנה רק את המהירות, לא את הכיוון.
// כדור שנבחר במקלדת (Tab) עוצר. מי שביקש פחות תנועה: הכדורים עומדים במקום.
// =========================================

const contactBalls = document.querySelectorAll(".contact-ball");

if (contactBalls.length > 0) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileScreen = window.matchMedia("(max-width: 1024px) and (orientation: portrait)");

  // המהירות: כמה קטרים של כדור בשנייה. במובייל לאט יותר.
  // המהירות המקורית (0.4 ו-0.22), פי 2 ועוד 50% (פי 3 בסך הכול),
  // ומחולקת ב-1.15 כי הכדורים גדלו ב-15% (כדי שהמהירות בפיקסלים תהיה בדיוק פי 3)
  // ועוד 40% (פי 1.4)
  const desktopSpeed = 0.4 * 3 / 1.15 * 1.4;
  // במובייל עוד 60% (פי 1.6): כאן מגיעים לכדורים באצבע, ולא רודפים אחריהם בעכבר
  const mobileSpeed = 0.22 * 3 / 1.15 * 1.4 * 1.6;
  // ההאטה ליד העכבר: באיזה מרחק (בקטרים, ממרכז הכדור) ועד כמה (0.04 = 4% מהמהירות).
  // 4% מהמהירות המשולשת = אותה מהירות איטית כמו בהתחלה, כך שעדיין קל לתפוס את הכדור
  const slowRadius = 1.5;
  const slowSpeed = 0.04;
  // כמה מהר הכדור מאט כשהעכבר מתקרב, וכמה לאט הוא חוזר למהירות כשהעכבר מתרחק
  const slowDownRate = 6;
  const speedUpRate = 1.2;
  // בכל צעד קטן כדור זז לכל היותר פיקסל אחד, כדי שההתנגשות תיתפס בדיוק ברגע המגע
  const maxStepDistance = 1;

  // נקודות ההתחלה, ביחס לאזור הוורוד (0 עד 1), מחוץ לכותרת. גם המקום שבו הם עומדים כשאין תנועה
  const desktopStart = [[0.12, 0.45], [0.88, 0.4], [0.88, 0.85], [0.12, 0.85]];
  const mobileStart = [[0.2, 0.3], [0.8, 0.3], [0.2, 0.8], [0.8, 0.8]];
  // הקיר התחתון: הקו שבו מתחיל החלק הכתום (אם יש כזה בעמוד)
  const bottomWall = document.querySelector(".say-hi-about");
  // שכבת הכדורים, והשורה הראשונה של הגריד שמעל הכתום (רק במובייל)
  const ballsLayer = document.querySelector(".contact-balls");
  const topRow = document.querySelector(".say-hi-top-row");

  // הגובה של החלק הכתום (לפי הטקסט) נשמר ב---say-hi-about-height,
  // כדי שהגריד הוורוד יחלק את השורות העודפות לפי המקום שבאמת נשאר מעליו
  if (bottomWall && "ResizeObserver" in window) {
    new ResizeObserver(function () {
      document.documentElement.style.setProperty("--say-hi-about-height", bottomWall.offsetHeight + "px");
    }).observe(bottomWall);
  }

  // העכבר (או האצבע בזמן נגיעה). null = אין עכבר בחלון
  let pointer = null;
  let lastTime = null;
  let frame = null;

  // כיווני ההתחלה: שונים מאוד זה מזה (120 מעלות בין כדור לכדור), כך שהמסלולים נחתכים.
  // אף כיוון לא קרוב לאופקי או לאנכי, אחרת כדור "נתקע" בין שני קירות מול אותו קיר
  const firstAngle = Math.random() * Math.PI * 2;
  function startAngle(i) {
    let angle = firstAngle + (i * Math.PI * 2) / contactBalls.length;
    const fromAxis = ((angle % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); // 0 עד 90 מעלות
    const minFromAxis = Math.PI / 9; // 20 מעלות
    if (fromAxis < minFromAxis) angle += minFromAxis;
    if (fromAxis > Math.PI / 2 - minFromAxis) angle -= minFromAxis;
    return angle;
  }

  // המצב של כל כדור: מרכז, כיוון התנועה (וקטור באורך 1), ועד כמה הוא מואט כרגע (1 = מהירות מלאה)
  const balls = Array.from(contactBalls).map(function (element, i) {
    const angle = startAngle(i);
    const ball = { element: element, x: 0, y: 0, dx: Math.cos(angle), dy: Math.sin(angle), pace: 1, focused: false };
    // עוצר רק בפוקוס מהמקלדת. נגיעה בכדור (שנותנת לו פוקוס בחלק מהדפדפנים) לא עוצרת אותו
    element.addEventListener("focus", function () { ball.focused = element.matches(":focus-visible"); });
    element.addEventListener("blur", function () { ball.focused = false; });
    // כדור שעוד לא מחובר לשום קובץ (href="#", כמו CV): הלחיצה לא עושה כלום
    element.addEventListener("click", function (event) {
      if (element.getAttribute("href") === "#") event.preventDefault();
    });
    return ball;
  });

  // הכדור של המייל: לחיצה (גם נגיעה, גם Enter) מעתיקה את הכתובת ופותחת לידו את התווית.
  // התווית נפתחת ליד המקום שבו הכדור נמצא ברגע הלחיצה (מימין, ואם אין מקום משמאל),
  // תמיד כולה בתוך המסך. אחרי 3 שניות היא נסגרת, ולחיצה בכל מקום אחר סוגרת אותה מיד.
  // אם ההעתקה נכשלת, התווית נפתחת רק עם הכתובת, כדי להעתיק ידנית
  const emailBall = document.querySelector(".contact-ball--email");
  const emailLabel = document.querySelector(".email-label");
  if (emailBall && emailLabel) {
    const emailAddress = emailLabel.querySelector(".email-label-address").textContent;
    let closeTimer = null;

    function closeEmailLabel() {
      clearTimeout(closeTimer);
      emailLabel.classList.remove("is-open");
    }

    function openEmailLabel(ballBox, copied) {
      const labelWidth = emailLabel.offsetWidth;
      const labelHeight = emailLabel.offsetHeight;
      const gap = parseFloat(getComputedStyle(emailLabel).getPropertyValue("--email-label-gap")) || 0;
      let left = ballBox.right + gap;
      if (left + labelWidth > window.innerWidth) left = ballBox.left - gap - labelWidth;
      let top = ballBox.top + ballBox.height / 2 - labelHeight / 2;
      // כולה בתוך המסך
      left = Math.min(Math.max(left, 0), window.innerWidth - labelWidth);
      top = Math.min(Math.max(top, 0), window.innerHeight - labelHeight);
      emailLabel.style.left = left + "px";
      emailLabel.style.top = top + "px";
      emailLabel.classList.toggle("is-copy-failed", !copied);
      emailLabel.classList.add("is-open");
      clearTimeout(closeTimer);
      const openTime = parseFloat(getComputedStyle(emailLabel).getPropertyValue("--email-label-time")) || 3000;
      closeTimer = setTimeout(closeEmailLabel, openTime);
    }

    emailBall.addEventListener("click", function () {
      // המקום של הכדור ברגע הלחיצה (הוא ממשיך לזוז בזמן ההעתקה)
      const ballBox = emailBall.getBoundingClientRect();
      // ההעתקה בתוך הלחיצה (אחרת דפדפנים חוסמים אותה)
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(emailAddress).then(
          function () { openEmailLabel(ballBox, true); },
          function () { openEmailLabel(ballBox, false); }
        );
      } else {
        openEmailLabel(ballBox, false);
      }
    });

    // לחיצה בכל מקום אחר (לא על הכדור ולא על התווית) סוגרת מיד
    document.addEventListener("pointerdown", function (event) {
      if (!emailLabel.classList.contains("is-open")) return;
      if (emailBall.contains(event.target) || emailLabel.contains(event.target)) return;
      closeEmailLabel();
    });
  }

  // הקירות: האזור הוורוד שגלוי. מהצדדים ומלמעלה החלון פחות המסגרת הכתומה,
  // ומלמטה הקו שבו מתחיל החלק הכתום. הכול ביחס למסך (שכבת הכדורים קבועה על המסך),
  // כך שבמובייל, כשהכתום עולה בגלילה, הקיר התחתון עולה איתו ודוחף את הכדורים.
  // במובייל הקיר לא עולה מעל שתי שורות של הגריד: משם הכדורים ממשיכים לנוע מתחת לכתום,
  // ושכבת הכדורים נחתכת בקצה הכתום, כך שרואים רק את מה שבחלק הוורוד הגלוי
  function getBounds() {
    const frame = getComputedStyle(document.body, "::after");
    const windowBottom = window.innerHeight - (parseFloat(frame.borderBottomWidth) || 0);
    let bottom = bottomWall
      ? Math.min(windowBottom, bottomWall.getBoundingClientRect().top)
      : windowBottom;
    const rowHeight = topRow ? topRow.offsetHeight : 0; // משבצת וקו (0 במחשב)
    if (rowHeight > 0) {
      const visibleBottom = Math.max(bottom, rowHeight);
      ballsLayer.style.clipPath = "inset(0 0 " + Math.max(0, window.innerHeight - visibleBottom) + "px 0)";
      bottom = Math.max(bottom, 2 * rowHeight);
    } else {
      ballsLayer.style.clipPath = "";
    }
    return {
      left: parseFloat(frame.borderLeftWidth) || 0,
      top: parseFloat(frame.borderTopWidth) || 0,
      right: window.innerWidth - (parseFloat(frame.borderRightWidth) || 0),
      bottom: bottom,
      // במובייל: המשבצת של ההמבורגר (בפינה השמאלית העליונה) היא מכשול, והכדורים לא נכנסים אליה
      menuCell: rowHeight > 0 ? { right: rowHeight, bottom: rowHeight } : null
    };
  }

  // הרדיוס של כל כדור, מהגודל האמיתי שלו על המסך (getBoundingClientRect לא מעגל לפיקסל שלם).
  // זה גם רדיוס ההתנגשות בפיזיקה
  function measureRadii() {
    balls.forEach(function (ball) {
      ball.radius = ball.element.getBoundingClientRect().width / 2;
    });
  }

  function draw(ball) {
    ball.element.style.transform = "translate(" + (ball.x - ball.radius) + "px, " + (ball.y - ball.radius) + "px)";
  }

  // מציב את הכדורים בנקודות ההתחלה
  function placeBalls() {
    const start = mobileScreen.matches ? mobileStart : desktopStart;
    const bounds = getBounds();
    measureRadii();
    balls.forEach(function (ball, i) {
      ball.x = bounds.left + start[i % start.length][0] * (bounds.right - bounds.left);
      ball.y = bounds.top + start[i % start.length][1] * (bounds.bottom - bounds.top);
      draw(ball);
      ball.element.classList.add("is-ready");
    });
  }

  // קיר: כשקצה הכדור מגיע לקיר, הכדור נצמד אליו והכיוון מתהפך (כמו כדור שפוגע בשולחן ביליארד)
  function bounceOffWalls(ball, bounds) {
    if (ball.x - ball.radius < bounds.left) { ball.x = bounds.left + ball.radius; ball.dx = Math.abs(ball.dx); }
    if (ball.x + ball.radius > bounds.right) { ball.x = bounds.right - ball.radius; ball.dx = -Math.abs(ball.dx); }
    if (ball.y - ball.radius < bounds.top) { ball.y = bounds.top + ball.radius; ball.dy = Math.abs(ball.dy); }
    if (ball.y + ball.radius > bounds.bottom) { ball.y = bounds.bottom - ball.radius; ball.dy = -Math.abs(ball.dy); }
  }

  // מכשול מלבני בפינה השמאלית העליונה (המשבצת של ההמבורגר): כשהכדור נוגע בו,
  // הוא נדחף החוצה מהנקודה הקרובה ביותר במלבן, וחוזר ממנו כמו מקיר
  function bounceOffCorner(ball, cell) {
    const nearestX = Math.min(ball.x, cell.right);
    const nearestY = Math.min(ball.y, cell.bottom);
    let nx = ball.x - nearestX;
    let ny = ball.y - nearestY;
    const distance = Math.hypot(nx, ny);
    if (distance >= ball.radius) return;
    if (distance < 0.001) {
      // המרכז בתוך המשבצת: יוצאים מהצלע הקרובה
      if (cell.right - ball.x < cell.bottom - ball.y) { nx = 1; ny = 0; } else { nx = 0; ny = 1; }
      ball.x = nx ? cell.right + ball.radius : ball.x;
      ball.y = ny ? cell.bottom + ball.radius : ball.y;
    } else {
      nx /= distance;
      ny /= distance;
      ball.x = nearestX + nx * ball.radius;
      ball.y = nearestY + ny * ball.radius;
    }
    const along = ball.dx * nx + ball.dy * ny;
    if (along < 0) {
      ball.dx -= 2 * along * nx;
      ball.dy -= 2 * along * ny;
    }
  }

  // שומר כיוון חדש לכדור (וקטור באורך 1). אם התנועה אחרי ההתנגשות כמעט אפס
  // (כדור שפגע בכדור עומד חזיתית), הכדור פשוט מוחזר מנקודת המגע כמו מקיר
  function setDirection(ball, x, y, nx, ny) {
    const length = Math.hypot(x, y);
    if (length > 0.001) {
      ball.dx = x / length;
      ball.dy = y / length;
    } else {
      const along = ball.dx * nx + ball.dy * ny;
      ball.dx -= 2 * along * nx;
      ball.dy -= 2 * along * ny;
    }
  }

  // התנגשות בין שני כדורים: רק כשהמרחק בין המרכזים קטן מסכום הרדיוסים, כלומר הקצוות נוגעים
  function collide(a, b) {
    const offsetX = b.x - a.x;
    const offsetY = b.y - a.y;
    const distance = Math.hypot(offsetX, offsetY);
    const touching = a.radius + b.radius;
    if (distance >= touching) return;

    // הכיוון של קו המגע, מהמרכז של a למרכז של b
    const nx = distance > 0 ? offsetX / distance : 1;
    const ny = distance > 0 ? offsetY / distance : 0;

    // לא חודרים: מרחיקים את שניהם לאורך קו המגע, עד שהם בדיוק נוגעים
    const overlap = (touching - distance) / 2;
    a.x -= nx * overlap;
    a.y -= ny * overlap;
    b.x += nx * overlap;
    b.y += ny * overlap;

    // התנועה האמיתית של כל כדור (כיוון כפול הקצב שלו)
    const ax = a.dx * a.pace, ay = a.dy * a.pace;
    const bx = b.dx * b.pace, by = b.dy * b.pace;
    const approach = (ax - bx) * nx + (ay - by) * ny;
    if (approach <= 0) return; // כבר מתרחקים זה מזה

    // התנגשות אלסטית בין שני כדורים באותו משקל: הם מחליפים ביניהם את התנועה שלאורך קו המגע.
    // מזה נקבע הכיוון החדש של כל אחד. המהירות של כל כדור נשארת קבועה
    setDirection(a, ax - approach * nx, ay - approach * ny, nx, ny);
    setDirection(b, bx + approach * nx, by + approach * ny, nx, ny);
  }

  function step(time) {
    const dt = lastTime === null ? 0 : Math.min(0.05, (time - lastTime) / 1000);
    lastTime = time;

    measureRadii();
    const bounds = getBounds();
    // המהירות בפיקסלים לשנייה (לפי הקוטר של הכדור)
    const speed = (mobileScreen.matches ? mobileSpeed : desktopSpeed) * balls[0].radius * 2;

    // 1. ההאטה: ליד העכבר הכדור מאט מהר, ורחוק ממנו הוא חוזר לאט למהירות מלאה
    balls.forEach(function (ball) {
      let targetPace = 1;
      if (ball.focused) {
        targetPace = 0;
      } else if (pointer && Math.hypot(pointer.x - ball.x, pointer.y - ball.y) < slowRadius * ball.radius * 2) {
        targetPace = slowSpeed;
      }
      const rate = targetPace < ball.pace ? slowDownRate : speedUpRate;
      ball.pace += (targetPace - ball.pace) * (1 - Math.exp(-rate * dt));
    });

    // 2. התזוזה, בצעדים קטנים: אחרי כל צעד בודקים קירות והתנגשויות
    const steps = Math.min(20, Math.max(1, Math.ceil((speed * dt) / maxStepDistance)));
    const stepTime = dt / steps;
    for (let s = 0; s < steps; s++) {
      balls.forEach(function (ball) {
        ball.x += ball.dx * speed * ball.pace * stepTime;
        ball.y += ball.dy * speed * ball.pace * stepTime;
      });
      balls.forEach(function (ball, i) {
        balls.slice(i + 1).forEach(function (other) {
          collide(ball, other);
        });
      });
      balls.forEach(function (ball) {
        bounceOffWalls(ball, bounds);
        if (bounds.menuCell) bounceOffCorner(ball, bounds.menuCell);
      });
    }

    balls.forEach(draw);
    frame = requestAnimationFrame(step);
  }

  function start() {
    cancelAnimationFrame(frame);
    frame = null;
    lastTime = null;
    placeBalls();
    if (!reducedMotion.matches) frame = requestAnimationFrame(step);
  }

  // העכבר: איפה הוא בחלון. רק עכבר: במכשירי מגע אין האטה, והכדורים תמיד נעים במהירות הרגילה
  // (נגיעה שנגמרת בגלילה לא שולחת pointerup, ומיקום שנשאר היה מקפיא את הכדורים לידו)
  window.addEventListener("pointermove", function (event) {
    if (event.pointerType === "mouse") pointer = { x: event.clientX, y: event.clientY };
  });
  window.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "mouse") pointer = { x: event.clientX, y: event.clientY };
  });
  document.documentElement.addEventListener("pointerleave", function () {
    pointer = null;
  });

  // כשמשנים את גודל החלון: בלי תנועה מציבים מחדש. עם תנועה, הקירות מחזירים את הכדורים פנימה
  window.addEventListener("resize", function () {
    if (reducedMotion.matches) placeBalls();
  });
  // במובייל הקיר התחתון זז בגלילה. בלי תנועה: מציבים מחדש באזור הוורוד שגלוי
  window.addEventListener("scroll", function () {
    if (reducedMotion.matches) placeBalls();
  }, { passive: true });
  reducedMotion.addEventListener("change", start);
  mobileScreen.addEventListener("change", start);

  document.fonts.ready.then(start);
}

// =========================================
// בר הבחירה (התפריט): בטעינה הוא סגור.
// לחיצה על ההמבורגר פותחת אותו, והוא מחליק פנימה מלמעלה (התנועה ב-styles.css).
// הוא נסגר בלחיצה נוספת על ההמבורגר, בלחיצה בכל מקום שהוא לא הבר, או ב-Esc.
// גלילה לא סוגרת אותו.
// לחיצה על כפתור בבר: הקו מתחת למילה מצטייר, ובסוף התנועה עוברים לעמוד.
// =========================================

const navBar = document.querySelector(".nav-bar");

if (navBar) {
  // ההמבורגר של העמוד (פותח) וההמבורגר שבתוך הבר (סוגר)
  const pageMenuButtons = document.querySelectorAll('.menu-button[aria-controls="nav-bar"]:not(.nav-bar-menu)');
  const barMenuButton = navBar.querySelector(".nav-bar-menu");
  const navLinks = navBar.querySelectorAll(".nav-bar-link");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function isNavOpen() {
    return navBar.classList.contains("is-open");
  }

  // הבר מכסה לגמרי את ההמבורגר של העמוד: אם ההמבורגר יורד מתחת לקצה התחתון של הבר,
  // הבר מתארך כלפי מטה עד מעט מתחתיו (--nav-cover-extra ב-styles.css)
  const coverMargin = 2; // פיקסלים מתחת להמבורגר
  function coverPageMenu() {
    navBar.style.setProperty("--nav-cover-extra", "0px");
    const barBottom = navBar.offsetHeight;
    let menuBottom = 0;
    pageMenuButtons.forEach(function (button) {
      // לפי הגודל המלא, גם אם ההמבורגר עוד קטן מהלחיצה
      const box = button.getBoundingClientRect();
      if (box.height > 0) menuBottom = Math.max(menuBottom, box.top + box.height / 2 + button.offsetHeight / 2);
    });
    const extra = Math.max(0, Math.ceil(menuBottom + coverMargin - barBottom));
    navBar.style.setProperty("--nav-cover-extra", extra + "px");
  }

  // ההמבורגר של העמוד יכול לזוז (גודל החלון, גלילה), אז מודדים שוב כשהבר פתוח
  window.addEventListener("resize", function () {
    if (isNavOpen()) coverPageMenu();
  });
  window.addEventListener("scroll", function () {
    if (isNavOpen()) coverPageMenu();
  }, { capture: true, passive: true });

  // fromKeyboard: נפתח במקלדת, אז הפוקוס עובר להמבורגר שבתוך הבר
  function setNavOpen(open, fromKeyboard) {
    if (open) coverPageMenu();
    // אם הפוקוס היה בתוך הבר כשהוא נסגר, מחזירים אותו להמבורגר של העמוד
    const focusWasInside = navBar.contains(document.activeElement);

    navBar.classList.toggle("is-open", open);
    pageMenuButtons.forEach(function (button) {
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });

    if (open && fromKeyboard) {
      barMenuButton.focus({ preventScroll: true });
    } else if (focusWasInside && pageMenuButtons[0]) {
      pageMenuButtons[0].focus({ preventScroll: true });
    }
  }

  pageMenuButtons.forEach(function (button) {
    button.addEventListener("click", function (event) {
      // event.detail הוא 0 כשהלחיצה הגיעה מהמקלדת (Enter או רווח)
      setNavOpen(!isNavOpen(), event.detail === 0);
    });
  });

  barMenuButton.addEventListener("click", function () {
    setNavOpen(false);
  });

  // לחיצה בכל מקום שהוא לא הבר (וגם לא ההמבורגר, שמטפל בעצמו) סוגרת
  document.addEventListener("click", function (event) {
    if (!isNavOpen()) return;
    if (navBar.contains(event.target)) return;
    if (event.target.closest('.menu-button[aria-controls="nav-bar"]')) return;
    setNavOpen(false);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && isNavOpen()) {
      setNavOpen(false);
    }
  });

  // האם הקו מתחת למילה כבר מצויר עד הסוף (למשל אחרי hover, או בעמוד הנוכחי)
  function isUnderlineDrawn(link) {
    const transform = getComputedStyle(link, "::after").transform;
    return transform === "none" || new DOMMatrix(transform).a === 1;
  }

  // מחכה שהקו יסיים להצטייר, ואז מריץ את הפעולה
  function afterUnderlineDrawn(link, action) {
    if (reduceMotion.matches || isUnderlineDrawn(link)) {
      action();
      return;
    }

    let done = false;
    function finish() {
      if (done) return;
      done = true;
      link.removeEventListener("transitionend", onTransitionEnd);
      action();
    }
    function onTransitionEnd(event) {
      if (event.propertyName === "transform") finish();
    }

    link.addEventListener("transitionend", onTransitionEnd);
    // גיבוי, אם האירוע לא מגיע: משך התנועה מ-styles.css ועוד קצת
    const duration = parseFloat(getComputedStyle(link, "::after").transitionDuration) * 1000;
    setTimeout(finish, duration + 100);
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      // Cmd/Ctrl/Shift + לחיצה (פתיחה בלשונית חדשה): כמו קישור רגיל
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      link.classList.add("is-pressed");

      afterUnderlineDrawn(link, function () {
        if (link.href) {
          goToPage(link.href); // מעבר בין עמודים (page-transition.js)
        } else {
          // כפתור שעוד לא מוביל לשום מקום: הקו נאסף חזרה (אלא אם העכבר עליו)
          link.classList.remove("is-pressed");
        }
      });
    });
  });

  // חזרה לעמוד בכפתור "אחורה": הבר סגור והקווים במצב הרגיל
  window.addEventListener("pageshow", function () {
    navLinks.forEach(function (link) {
      link.classList.remove("is-pressed");
    });
    navBar.classList.remove("is-open");
    pageMenuButtons.forEach(function (button) {
      button.setAttribute("aria-expanded", "false");
    });
  });
}

// =========================================
// עמוד Leftovers*: המפה.
// הקואורדינטות בפינה משתנות לפי מיקום העכבר על המפה, כאילו זו מפה אמיתית:
// - המרכז של map-area הוא הכפר (37°07′51″S 62°48′27″W).
// - הכיוון לפי שושנת הרוחות שבתמונה: מערב למעלה, מזרח למטה, צפון ימינה, דרום שמאלה.
// - קנה המידה לפי סרגל המרחק בתמונה: 0–400 מטר = 207 פיקסלים בקובץ.
// כשהעכבר יוצא מ-map-area (או נמצא על המקרא שבתחתית), הקואורדינטות חוזרות לכפר
// בתנועה מהירה של ספירה.
// העיגולים עם האותיות: hover על עיגול במפה או על הציור שלו במקרא מקפיץ את העיגול ("פופ").
// hover על ציור במקרא מקפיץ גם את הקואורדינטות למיקום של העיגול שלו.
// בטלפון: נגיעה מציגה את הקואורדינטות / הפופ לשנייה וחצי. הנגיעה לא חוסמת גלילה.
// =========================================
const leftoversMap = document.querySelector(".leftovers-map");

if (leftoversMap) {
  const latitudeText = document.querySelector(".leftovers-latitude");
  const longitudeText = document.querySelector(".leftovers-longitude");
  const markers = leftoversMap.querySelectorAll(".map-marker");
  const sketches = leftoversMap.querySelectorAll(".map-sketch");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // הכפר (במעלות עשרוניות: דרום ומערב שליליים)
  const village = { lat: -(37 + 7 / 60 + 51 / 3600), lon: -(62 + 48 / 60 + 27 / 3600) };
  const metersPerImagePixel = 400 / 207;
  const metersPerDegreeLat = 111320;
  const metersPerDegreeLon = 111320 * Math.cos(village.lat * Math.PI / 180);
  const countDuration = 450;  // משך הספירה חזרה לכפר (מילישניות)
  const touchHoldTime = 1500; // כמה זמן נגיעה בטלפון מציגה את התוצאה

  // משתנה CSS מספרי (מיקומים וגדלים בפיקסלים של קובץ התמונה)
  function cssNumber(element, name) {
    return parseFloat(getComputedStyle(element).getPropertyValue(name));
  }

  const image = { width: cssNumber(leftoversMap, "--map-image-width"), height: cssNumber(leftoversMap, "--map-image-height") };
  const area = {
    x: cssNumber(leftoversMap, "--map-area-x"),
    y: cssNumber(leftoversMap, "--map-area-y"),
    width: cssNumber(leftoversMap, "--map-area-width"),
    height: cssNumber(leftoversMap, "--map-area-height")
  };
  const areaCenter = { x: area.x + area.width / 2, y: area.y + area.height / 2 };

  let shown = { lat: village.lat, lon: village.lon }; // מה שמוצג עכשיו
  let countFrame = null;
  let touchTimer = null;
  let activeSketch = null; // הציור במקרא שהעכבר עליו (אם יש)

  // נקודה בפיקסלים של קובץ התמונה → קו רוחב ואורך
  function imagePointToCoordinates(x, y) {
    return {
      lat: village.lat + (x - areaCenter.x) * metersPerImagePixel / metersPerDegreeLat,
      lon: village.lon + (y - areaCenter.y) * metersPerImagePixel / metersPerDegreeLon
    };
  }

  // מיקום העכבר / האצבע → פיקסלים של קובץ התמונה
  function eventToImagePoint(event) {
    const box = leftoversMap.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) / box.width * image.width,
      y: (event.clientY - box.top) / box.height * image.height
    };
  }

  function insideArea(point) {
    return point.x >= area.x && point.x <= area.x + area.width &&
           point.y >= area.y && point.y <= area.y + area.height;
  }

  // מעלות עשרוניות → "37°07′51″S"
  function toDms(value, positive, negative) {
    let totalSeconds = Math.round(Math.abs(value) * 3600);
    const degrees = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = function (number) { return String(number).padStart(2, "0"); };
    return pad(degrees) + "°" + pad(minutes) + "′" + pad(seconds) + "″" + (value < 0 ? negative : positive);
  }

  function showCoordinates(coordinates) {
    shown = coordinates;
    latitudeText.textContent = toDms(coordinates.lat, "N", "S");
    longitudeText.textContent = toDms(coordinates.lon, "E", "W");
  }

  function stopCounting() {
    if (countFrame) cancelAnimationFrame(countFrame);
    countFrame = null;
  }

  // מציג מיד (בזמן שהעכבר זז, או קפיצה למיקום של עיגול)
  function setCoordinates(coordinates) {
    stopCounting();
    showCoordinates(coordinates);
  }

  // ספירה מהירה חזרה לכפר
  function countBackToVillage() {
    if (countFrame) return;
    if (reducedMotion.matches) {
      showCoordinates(village);
      return;
    }
    const from = shown;
    const start = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - start) / countDuration);
      const eased = 1 - Math.pow(1 - progress, 3);
      showCoordinates({
        lat: from.lat + (village.lat - from.lat) * eased,
        lon: from.lon + (village.lon - from.lon) * eased
      });
      countFrame = progress < 1 ? requestAnimationFrame(step) : null;
    }
    countFrame = requestAnimationFrame(step);
  }

  function markerFor(letter) {
    return leftoversMap.querySelector('.map-marker[data-marker="' + letter + '"]');
  }

  function markerCoordinates(marker) {
    return imagePointToCoordinates(cssNumber(marker, "--x"), cssNumber(marker, "--y"));
  }

  function popMarker(letter, popped) {
    markerFor(letter).classList.toggle("is-popped", popped);
  }

  // ----- עכבר -----
  leftoversMap.addEventListener("pointermove", function (event) {
    if (event.pointerType !== "mouse" || activeSketch) return;
    const point = eventToImagePoint(event);
    if (insideArea(point)) {
      setCoordinates(imagePointToCoordinates(point.x, point.y));
    } else {
      countBackToVillage();
    }
  });

  leftoversMap.addEventListener("pointerleave", function (event) {
    if (event.pointerType === "mouse") countBackToVillage();
  });

  markers.forEach(function (marker) {
    marker.addEventListener("pointerenter", function (event) {
      if (event.pointerType === "mouse") marker.classList.add("is-popped");
    });
    marker.addEventListener("pointerleave", function (event) {
      if (event.pointerType === "mouse") marker.classList.remove("is-popped");
    });
  });

  sketches.forEach(function (sketch) {
    const letter = sketch.dataset.marker;
    sketch.addEventListener("pointerenter", function (event) {
      if (event.pointerType !== "mouse") return;
      activeSketch = sketch;
      popMarker(letter, true);
      setCoordinates(markerCoordinates(markerFor(letter)));
    });
    sketch.addEventListener("pointerleave", function (event) {
      if (event.pointerType !== "mouse") return;
      activeSketch = null;
      popMarker(letter, false);
      countBackToVillage();
    });
  });

  // ----- מקלדת: Focus נראה כמו hover -----
  markers.forEach(function (marker) {
    marker.addEventListener("focus", function () {
      marker.classList.add("is-popped");
      setCoordinates(markerCoordinates(marker));
    });
    marker.addEventListener("blur", function () {
      marker.classList.remove("is-popped");
      countBackToVillage();
    });
  });

  sketches.forEach(function (sketch) {
    const letter = sketch.dataset.marker;
    sketch.addEventListener("focus", function () {
      popMarker(letter, true);
      setCoordinates(markerCoordinates(markerFor(letter)));
    });
    sketch.addEventListener("blur", function () {
      popMarker(letter, false);
      countBackToVillage();
    });
  });

  // ----- טלפון: נגיעה (click מגיע רק אחרי נגיעה, לא אחרי גלילה) -----
  leftoversMap.addEventListener("click", function (event) {
    if (lastPointerType !== "touch") return;
    // אחרי נגיעה ארוכה עם הזכוכית המגדלת זו לא נגיעה רגילה
    if (lensWasShown) return;

    clearTimeout(touchTimer);
    markers.forEach(function (marker) { marker.classList.remove("is-popped"); });

    const target = event.target.closest(".map-marker, .map-sketch");
    const point = eventToImagePoint(event);

    if (target) {
      const marker = markerFor(target.dataset.marker);
      marker.classList.add("is-popped");
      setCoordinates(target.classList.contains("map-marker") && insideArea(point)
        ? imagePointToCoordinates(point.x, point.y)
        : markerCoordinates(marker));
    } else if (insideArea(point)) {
      setCoordinates(imagePointToCoordinates(point.x, point.y));
    } else {
      return;
    }

    touchTimer = setTimeout(function () {
      markers.forEach(function (marker) { marker.classList.remove("is-popped"); });
      countBackToVillage();
    }, touchHoldTime);
  });

  // ----- הזכוכית המגדלת -----
  // פעילה כבר בטעינה. לחיצה על האייקון (או Esc) מכבה ומפעילה. כשהמצב פעיל, עיגול סביב העכבר
  // מציג את הפוסטר מוגדל, מהקובץ המקורי. הקואורדינטות ממשיכות להתעדכן (pointermove למעלה).
  // בטלפון: החלקה מהירה גוללת כרגיל. נגיעה ארוכה (lensHoldTime) מציגה את העיגול מעט מעל האצבע,
  // גרירה מזיזה אותו, ובשחרור הוא נעלם.
  const magnifierButton = document.querySelector(".magnifier-button");
  const lens = leftoversMap.querySelector(".magnifier-lens");
  const lensHoldTime = 300;     // כמה זמן מחזיקים את האצבע לפני שהעיגול מופיע
  const lensMoveTolerance = 10; // כמה פיקסלים האצבע יכולה לזוז בזמן ההחזקה (יותר מזה = גלילה)
  let magnifying = true;
  let lensHeld = false;         // בטלפון: העיגול מוצג אחרי נגיעה ארוכה
  let lensHoldTimer = null;
  let lensStart = null;         // איפה האצבע נגעה
  let lastLensEvent = null;     // המיקום האחרון של האצבע
  let lensWasShown = false;     // הנגיעה הנוכחית הציגה את העיגול (אז היא לא נחשבת לחיצה)

  function setMagnifying(on) {
    magnifying = on;
    magnifierButton.setAttribute("aria-pressed", String(on));
    leftoversMap.classList.toggle("is-magnifying", on);
    if (!on) {
      stopLensHint();
      hideLens();
    }
  }

  function hideLens() {
    clearTimeout(lensHoldTimer);
    lensHeld = false;
    lens.classList.remove("is-visible");
  }

  // מזיז את העיגול ומציג בו את הנקודה שמתחת לעכבר / לאצבע
  function moveLens(event) {
    const box = leftoversMap.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (x < 0 || y < 0 || x > box.width || y > box.height) {
      lens.classList.remove("is-visible");
      return;
    }
    const zoom = cssNumber(leftoversMap, "--magnifier-zoom");
    const size = lens.offsetWidth;
    const border = lens.clientLeft;
    // בטלפון העיגול עולה מעל האצבע: חצי עיגול ועוד רבע עיגול (ברמז: בדיוק בנקודה)
    const lift = event.pointerType === "mouse" || event.pointerType === "hint" ? 0 : size * 0.75;
    lens.style.setProperty("--lens-x", x + "px");
    lens.style.setProperty("--lens-y", (y - lift) + "px");
    lens.style.setProperty("--lens-bg-width", box.width * zoom + "px");
    lens.style.setProperty("--lens-bg-x", (size / 2 - border - x * zoom) + "px");
    lens.style.setProperty("--lens-bg-y", (size / 2 - border - y * zoom) + "px");
    lens.classList.add("is-visible");
  }

  magnifierButton.addEventListener("click", function () {
    setMagnifying(!magnifying);
  });

  // ----- רמז חד-פעמי ואנימציית כניסה (רק שינוי גודל, styles.css) -----
  // כשהמפה נכנסת למסך בגלילה (לפחות חצי ממנה נראה), העיגול מופיע לרגע במרכז המפה:
  // גדל, נשאר כשנייה ומתכווץ. פעם אחת בכל כניסה לעמוד. במחשב רק כשהעכבר לא על המפה.
  // נגיעה במפה או כניסה של העכבר באמצע הרמז עוצרות אותו, והזכוכית עובדת כרגיל מיד.
  // אנימציית כניסה: בכל כניסה של העכבר למפה, ובטלפון בכל פעם שנגיעה ארוכה מציגה את העיגול,
  // העיגול גדל בקפיצה קטנה, ואז עוקב כרגיל.
  // ב-prefers-reduced-motion: בלי רמז ובלי אנימציית כניסה
  let lensHinting = false;
  let mouseOnMap = false;

  function stopLensHint() {
    if (!lensHinting) return;
    lensHinting = false;
    lens.classList.remove("is-hinting", "is-visible");
  }

  function showLensHint() {
    if (!magnifying || mouseOnMap || reducedMotion.matches) return;
    const box = leftoversMap.getBoundingClientRect();
    lensHinting = true;
    moveLens({ clientX: box.left + box.width / 2, clientY: box.top + box.height / 2, pointerType: "hint" });
    lens.classList.remove("is-entering");
    lens.classList.add("is-hinting");
  }

  function playLensEnter() {
    if (reducedMotion.matches) return;
    // מתחילים את האנימציה מחדש בכל כניסה
    lens.classList.remove("is-entering");
    void lens.offsetWidth;
    lens.classList.add("is-entering");
  }

  lens.addEventListener("animationend", function (event) {
    if (event.animationName === "magnifier-lens-hint") stopLensHint();
    if (event.animationName === "magnifier-lens-enter") lens.classList.remove("is-entering");
  });

  if ("IntersectionObserver" in window) {
    const hintObserver = new IntersectionObserver(function (entries) {
      const entry = entries[0];
      if (!entry.isIntersecting || !entry.rootBounds) return;
      // חצי מהמפה, או חצי מגובה המסך כשהמפה גבוהה ממנו
      const needed = Math.min(entry.boundingClientRect.height, entry.rootBounds.height) / 2;
      if (entry.intersectionRect.height < needed) return;
      hintObserver.disconnect();
      showLensHint();
    }, { threshold: Array.from({ length: 21 }, function (_, index) { return index / 20; }) });
    // הגענו במעבר קוביות: מתחילים לבדוק רק כשהעמוד נחשף, כדי שהרמז לא יקרה מתחת לקוביות
    if (document.documentElement.classList.contains("is-page-transition-arriving")) {
      document.addEventListener("pagetransitionend", function () { hintObserver.observe(leftoversMap); }, { once: true });
    } else {
      hintObserver.observe(leftoversMap);
    }
  }

  leftoversMap.addEventListener("pointerenter", function (event) {
    if (event.pointerType !== "mouse") return;
    mouseOnMap = true;
    stopLensHint();
    if (magnifying) playLensEnter();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && magnifying) setMagnifying(false);
  });

  leftoversMap.addEventListener("pointermove", function (event) {
    if (!magnifying) return;
    if (event.pointerType === "mouse") {
      moveLens(event);
      return;
    }
    lastLensEvent = event;
    if (!lensHeld) {
      // האצבע זזה לפני סוף ההחזקה: זו גלילה, אז העיגול לא יופיע
      if (lensStart && Math.hypot(event.clientX - lensStart.x, event.clientY - lensStart.y) > lensMoveTolerance) {
        clearTimeout(lensHoldTimer);
        lensStart = null;
      }
      return;
    }
    // גרירה בטלפון: העיגול והקואורדינטות זזים עם האצבע
    moveLens(event);
    const point = eventToImagePoint(event);
    if (insideArea(point)) setCoordinates(imagePointToCoordinates(point.x, point.y));
  });

  leftoversMap.addEventListener("pointerdown", function (event) {
    if (event.pointerType !== "mouse") stopLensHint();
    if (!magnifying || event.pointerType === "mouse") return;
    lensStart = { x: event.clientX, y: event.clientY };
    lastLensEvent = event;
    lensWasShown = false;
    clearTimeout(lensHoldTimer);
    lensHoldTimer = setTimeout(function () {
      lensHeld = true;
      lensWasShown = true;
      moveLens(lastLensEvent);
      playLensEnter();
    }, lensHoldTime);
  });

  // אחרי נגיעה ארוכה: גרירת האצבע מזיזה את העיגול ולא גוללת את העמוד
  leftoversMap.addEventListener("touchmove", function (event) {
    if (lensHeld) event.preventDefault();
  }, { passive: false });

  // באייפון: לחיצה ארוכה לא מתחילה את הגרירה המובנית של התמונה
  leftoversMap.addEventListener("dragstart", function (event) {
    event.preventDefault();
  });

  // נגיעה ארוכה לא פותחת את התפריט של הדפדפן
  leftoversMap.addEventListener("contextmenu", function (event) {
    if (magnifying && lastPointerType !== "mouse") event.preventDefault();
  });

  leftoversMap.addEventListener("pointerleave", function (event) {
    if (event.pointerType !== "mouse") return;
    mouseOnMap = false;
    lens.classList.remove("is-visible", "is-entering");
  });

  leftoversMap.addEventListener("pointerup", function (event) {
    if (event.pointerType !== "mouse") hideLens();
  });

  leftoversMap.addEventListener("pointercancel", hideLens);

  // בטעינה: הקואורדינטות של הכפר
  showCoordinates(village);
}

// =========================================
// עמוד Leftovers*: גלריית הלוקיישנים.
// כל לוקיישן הוא איור, ומעליו תמונה מוסתרת (בגודל ובמיקום שלה מהפיגמה).
// כשהעכבר על התמונה, היא נחשפת כמו סורק: מהצד (ימין או שמאל) הקרוב לנקודה
// שבה העכבר נכנס, ועד העכבר, בקו אנכי.
// כשהעכבר יוצא, התמונה נסגרת בתנועה רכה (ב-CSS) לצד הקרוב לנקודה שבה הוא יצא.
// בטלפון: גרירה לרוחב חושפת באותה צורה, ובשחרור היא נסגרת. גרירה למעלה ולמטה גוללת.
// =========================================
const locationPhotos = document.querySelectorAll(".location-photo");
const dragThreshold = 8; // כמה פיקסלים לרוחב האצבע צריכה לזוז לפני שהחשיפה מתחילה

locationPhotos.forEach(function (photo) {
  let side = "left";     // הצד שממנו התמונה נפתחת
  let hideLeft = 0;      // כמה מוסתר משמאל ומימין (באחוזים)
  let hideRight = 100;
  let touchStartX = null;
  let dragging = false;

  // מיקום העכבר / האצבע לרוחב התמונה, מ-0 (שמאל) עד 1 (ימין)
  function horizontalPosition(event) {
    const box = photo.getBoundingClientRect();
    return Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
  }

  function setHidden(left, right) {
    hideLeft = left;
    hideRight = right;
    photo.style.setProperty("--hide-left", left + "%");
    photo.style.setProperty("--hide-right", right + "%");
  }

  // חושף מהצד שנבחר ועד המיקום, בלי אנימציה
  function revealTo(event) {
    const position = horizontalPosition(event) * 100;
    photo.classList.add("is-revealing");
    if (side === "left") {
      setHidden(0, 100 - position);
    } else {
      setHidden(position, 0);
    }
  }

  // התחלה: הצד הקרוב יותר לנקודת הכניסה
  function start(event) {
    side = horizontalPosition(event) < 0.5 ? "left" : "right";
    revealTo(event);
  }

  // סגירה רכה לצד הקרוב יותר לנקודת היציאה:
  // הקצה של הצד הזה נשאר במקום, והקצה השני נאסף אליו
  function close(event) {
    photo.classList.remove("is-revealing");
    if (horizontalPosition(event) < 0.5) {
      setHidden(hideLeft, 100 - hideLeft);
    } else {
      setHidden(100 - hideRight, hideRight);
    }
  }

  // ----- עכבר -----
  photo.addEventListener("pointerenter", function (event) {
    if (event.pointerType === "mouse") start(event);
  });
  photo.addEventListener("pointermove", function (event) {
    if (event.pointerType === "mouse") revealTo(event);
  });
  photo.addEventListener("pointerleave", function (event) {
    if (event.pointerType === "mouse") close(event);
  });

  // ----- טלפון: גרירה לרוחב -----
  photo.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "mouse") return;
    touchStartX = event.clientX;
    dragging = false;
  });
  photo.addEventListener("pointermove", function (event) {
    if (event.pointerType === "mouse" || touchStartX === null) return;
    if (!dragging) {
      if (Math.abs(event.clientX - touchStartX) < dragThreshold) return;
      dragging = true;
      side = horizontalPosition({ clientX: touchStartX }) < 0.5 ? "left" : "right";
    }
    revealTo(event);
  });
  // שחרור, או שהדפדפן התחיל לגלול: נסגרת לצד הקרוב לאצבע
  function endTouch(event) {
    if (event.pointerType === "mouse") return;
    touchStartX = null;
    if (dragging) close(event);
    dragging = false;
  }
  photo.addEventListener("pointerup", endTouch);
  photo.addEventListener("pointercancel", endTouch);
});

// =========================================
// עמוד Leftovers*: Source Material, ציר הזמן של תצלומי הלוויין.
// כל שנה בציר מציגה את התצלום שלה. בטעינה אף שנה לא מוצגת (הווריאנט Default בפיגמה).
// במחשב: hover על שנה מציג את התצלום שלה, ולחיצה נועלת אותה. כשהעכבר יוצא
// משנה, חוזרים לשנה הנעולה.
// בטלפון: נגיעה בשנה מציגה ונועלת אותה, ונגיעה בשנה אחרת מחליפה.
// במקלדת: Focus עובד כמו hover, ו-Enter נועל.
// התצלום מתחלף במקום, בלי תנועה.
// כל תצלום מתחיל בגרסה קלה. בפעם הראשונה שהוא מוצג, נטען הקובץ המקורי (data-full)
// ומחליף אותה ברגע שהוא מוכן, כך שגם בחיבור איטי רואים תצלום מיד.
// =========================================
const sourceTimeline = document.querySelector(".source-timeline");

if (sourceTimeline) {
  const timelineYears = sourceTimeline.querySelectorAll(".timeline-year");
  const timelinePhotos = sourceTimeline.querySelectorAll(".timeline-photo");
  let lockedYear = null;   // השנה שנבחרה בלחיצה
  let hoveredYear = null;  // השנה שהעכבר (או הפוקוס) עליה
  let shownYear = null;    // השנה שהתצלום שלה מוצג עכשיו

  // טוען את הקובץ המקורי של התצלום ברקע, ומחליף אליו כשהוא מוכן (פעם אחת לכל תצלום)
  function loadFullPhoto(photo) {
    const image = photo.querySelector(".timeline-photo-image");
    if (!image.dataset.full) return;
    const full = new Image();
    full.src = image.dataset.full;
    delete image.dataset.full;
    full.decode().then(function () {
      image.src = full.src;
    }).catch(function () {});
  }

  // מציג את התצלום של השנה שעליה העכבר, ואם אין כזו, של השנה הנעולה
  function updateTimeline() {
    const nextYear = hoveredYear !== null ? hoveredYear : lockedYear;

    timelineYears.forEach(function (year, index) {
      year.classList.toggle("is-shown", index === nextYear);
      year.setAttribute("aria-pressed", String(index === lockedYear));
    });

    if (nextYear === shownYear) return;
    shownYear = nextYear;

    timelinePhotos.forEach(function (photo, index) {
      photo.classList.toggle("is-shown", index === shownYear);
      if (index === shownYear) {
        loadFullPhoto(photo);
      }
    });
  }

  timelineYears.forEach(function (year, index) {
    year.addEventListener("pointerenter", function (event) {
      if (event.pointerType !== "mouse") return;
      hoveredYear = index;
      updateTimeline();
    });
    year.addEventListener("pointerleave", function (event) {
      if (event.pointerType !== "mouse" || hoveredYear !== index) return;
      hoveredYear = null;
      updateTimeline();
    });

    // לחיצה, נגיעה או Enter: נועלים את השנה
    year.addEventListener("click", function () {
      lockedYear = index;
      updateTimeline();
    });

    // מקלדת: Focus כמו hover
    year.addEventListener("focus", function () {
      if (!year.matches(":focus-visible")) return;
      hoveredYear = index;
      updateTimeline();
    });
    year.addEventListener("blur", function () {
      if (hoveredYear !== index || year.matches(":hover")) return;
      hoveredYear = null;
      updateTimeline();
    });
  });
}

// =========================================
// עמודי הפרויקטים: רצועת What's Next (פרויקטים נוספים), רולר שזז כל הזמן.
//
// הרשימה של הפרויקטים ברצועה: מקום אחד לכל עמודי הפרויקט.
// כדי להוסיף פרויקט, מוסיפים אותו לרשימה:
//   image: התמונה | alt: תיאור התמונה | href: העמוד שלו (פרויקט שעוד אין לו עמוד: 404.html, דף בהקמה)
//   name: השם שמופיע ב-hover (\n = שורה חדשה, כמו בפיגמה)
//   width: הרוחב בפיגמה, אם הוא לא 258 | fit: "cover" או "fill"
//   crop: גודל ומיקום התמונה בתוך הריבוע, כמו בפיגמה (width, height, left, top באחוזים)
// =========================================
const nextProjectsList = [
  { image: "Images/next-projects/project-1.webp", alt: "The Perfect Crime", name: "The\nPerfect\nCrime", href: "the-perfect-crime-project.html", fit: "fill" },
  { image: "Images/next-projects/project-2.webp", alt: "Hora", name: "Hora", href: "404.html", width: 259, fit: "cover" },
  { image: "Images/next-projects/project-3.webp", alt: "Leftovers*", name: "Leftovers*", href: "leftovers-project.html", crop: { width: "123.11%", height: "153.68%", left: "-11.36%", top: "-12.98%" } },
  { image: "Images/next-projects/project-4.webp", alt: "Shunra", name: "Shunra", href: "shunra-project.html", crop: { width: "102.56%", height: "152.87%", left: "-1.07%", top: "-36.22%" } },
  { image: "Images/next-projects/project-5.webp", alt: "Touch Grass", name: "Touch\nGrass", href: "touch-grass-project.html", crop: { width: "100%", height: "100%", left: "0%", top: "0%" } },
  { image: "Images/next-projects/haven.webp", alt: "Haven", name: "Haven", href: "404.html", crop: { width: "140.63%", height: "100%", left: "-13.65%", top: "0%" } },
];

// התנועה: הרצועה זזה לאט מימין לשמאל, בלופ בלי קפיצה (הרשימה חוזרת על עצמה ברצף).
// העכבר דוחף: ככל שהוא קרוב יותר לקצה השמאלי של הרצועה, היא מהירה יותר,
// וכל שינוי מהירות רך. פוקוס במקלדת על תמונה עוצר את הרצועה עד שהפוקוס יוצא.
// ב-prefers-reduced-motion הרצועה לא זזה.
const nextProjectsStrip = document.querySelector(".next-projects");

if (nextProjectsStrip) {
  const track = nextProjectsStrip.querySelector(".next-projects-track");

  // ספארי 15 (בלי overflow: clip): הרצועה חותכת ב-hidden, אז פוקוס במקלדת יכול לגלול אותה.
  // מחזירים אותה מיד למקום (styles.css)
  if (window.CSS && CSS.supports && !CSS.supports("overflow", "clip")) {
    nextProjectsStrip.addEventListener("scroll", function () {
      nextProjectsStrip.scrollLeft = 0;
      nextProjectsStrip.scrollTop = 0;
    });
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const secondsPerProject = 3;  // המהירות הרגילה: כמה שניות לוקח לפרויקט אחד לעבור
  const mobileSpeedUp = 2.25;   // במובייל הרצועה מהירה פי 2.25
  const mobileScreen = window.matchMedia("(max-width: 1024px) and (orientation: portrait)");
  const maxPush = 5;            // כמה מהר יותר (פי) כשהעכבר צמוד לקצה השמאלי
  const pushArea = 0.5;         // החלק השמאלי של הרצועה שבו העכבר דוחף (חצי מהרוחב)
  const easeTime = 0.6;         // כמה רך שינוי המהירות (בשניות)

  let setWidth = 0;    // הרוחב של סבב אחד של הרשימה
  let offset = 0;      // כמה הרצועה זזה שמאלה (בתוך סבב אחד)
  let speed = 0;       // המהירות עכשיו (פיקסלים לשנייה)
  let push = 0;        // כמה העכבר דוחף (0 עד 1)
  let paused = false;  // פוקוס במקלדת על אחת התמונות
  let lastTime = null;

  // דימוי אחד: קישור עם התמונה, חתוכה כמו בפיגמה
  function createProject(project) {
    const link = document.createElement("a");
    link.className = "next-project";
    if (project.href) link.href = project.href;
    if (project.width) link.style.setProperty("--w", project.width);
    if (project.fit) link.style.setProperty("--fit", project.fit);
    if (project.crop) {
      link.style.setProperty("--crop-width", project.crop.width);
      link.style.setProperty("--crop-height", project.crop.height);
      link.style.setProperty("--crop-left", project.crop.left);
      link.style.setProperty("--crop-top", project.crop.top);
    }
    const image = document.createElement("img");
    image.src = project.image;
    image.alt = project.alt;
    image.draggable = false;
    link.appendChild(image);
    // הכיסוי עם שם הפרויקט, מופיע ב-hover ובפוקוס (CSS)
    if (project.name) {
      const overlay = document.createElement("span");
      overlay.className = "next-project-overlay text-timeline-year";
      overlay.setAttribute("aria-hidden", "true");
      overlay.textContent = project.name;
      link.appendChild(overlay);
    }
    return link;
  }

  // בונה את הרצועה: הרשימה חוזרת כמה פעמים שצריך כדי למלא את החלון, ועוד סבב זהה אחריה,
  // כך שכשסבב אחד יוצא משמאל, הסבב הבא כבר נמצא בדיוק במקומו
  function buildStrip() {
    track.textContent = "";
    let copies = 0;
    do {
      nextProjectsList.forEach(function (project) { track.appendChild(createProject(project)); });
      copies += 1;
    } while (track.scrollWidth < nextProjectsStrip.clientWidth && copies < 20);

    const firstRound = Array.from(track.children);
    setWidth = track.scrollWidth;
    firstRound.forEach(function (link) { track.appendChild(link.cloneNode(true)); });

    // בהתחלה הסבב הראשון ממורכז בחלון, כמו הפס הקבוע בפיגמה
    const usedWidth = setWidth - parseFloat(getComputedStyle(firstRound[0]).marginRight);
    offset = wrap((usedWidth - nextProjectsStrip.clientWidth) / 2);
    track.style.transform = "translateX(" + (-offset) + "px)";
  }

  // שומר את ההזזה בתוך סבב אחד (לופ)
  function wrap(value) {
    return ((value % setWidth) + setWidth) % setWidth;
  }

  function baseSpeed() {
    const firstProject = track.firstElementChild;
    const step = firstProject.offsetWidth + parseFloat(getComputedStyle(firstProject).marginRight);
    return step / secondsPerProject * (mobileScreen.matches ? mobileSpeedUp : 1);
  }

  function moveStrip(time) {
    if (lastTime === null) lastTime = time;
    const seconds = Math.min((time - lastTime) / 1000, 0.1);
    lastTime = time;

    const targetSpeed = paused || reducedMotion.matches ? 0 : baseSpeed() * (1 + (maxPush - 1) * push * push);
    // המהירות מתקרבת בהדרגה למהירות היעד, בלי קפיצות
    speed += (targetSpeed - speed) * (1 - Math.exp(-seconds / easeTime));
    if (paused || reducedMotion.matches) speed = 0;

    offset = wrap(offset + speed * seconds);
    track.style.transform = "translateX(" + (-offset) + "px)";
    requestAnimationFrame(moveStrip);
  }

  // העכבר דוחף: 1 בקצה השמאלי, 0 מאמצע הרצועה והלאה
  nextProjectsStrip.addEventListener("pointermove", function (event) {
    if (event.pointerType !== "mouse") return;
    const box = nextProjectsStrip.getBoundingClientRect();
    const fromLeft = (event.clientX - box.left) / box.width;
    push = Math.max(0, 1 - fromLeft / pushArea);
  });
  nextProjectsStrip.addEventListener("pointerleave", function () {
    push = 0;
  });

  // מקלדת: פוקוס על תמונה עוצר את הרצועה. אם התמונה חתוכה בקצה, מזיזים אותה פנימה
  nextProjectsStrip.addEventListener("focusin", function (event) {
    paused = true;
    speed = 0;
    const box = nextProjectsStrip.getBoundingClientRect();
    const linkBox = event.target.getBoundingClientRect();
    if (linkBox.left < box.left) offset = wrap(offset - (box.left - linkBox.left));
    else if (linkBox.right > box.right) offset = wrap(offset + (linkBox.right - box.right));
    track.style.transform = "translateX(" + (-offset) + "px)";
  });
  nextProjectsStrip.addEventListener("focusout", function (event) {
    if (!nextProjectsStrip.contains(event.relatedTarget)) paused = false;
  });

  buildStrip();
  speed = reducedMotion.matches ? 0 : baseSpeed();
  requestAnimationFrame(moveStrip);

  // כשרוחב החלון משתנה, בונים מחדש כדי שתמיד יהיו מספיק תמונות למלא אותו
  let lastStripWidth = nextProjectsStrip.clientWidth;
  window.addEventListener("resize", function () {
    if (nextProjectsStrip.clientWidth === lastStripWidth) return;
    lastStripWidth = nextProjectsStrip.clientWidth;
    buildStrip();
  });
}

// =========================================
// עמודי הפרויקטים במובייל: כותרות הסעיפים בגריד (Main Scenes, Color palette וכו').
// כל אחת יושבת בתוך המשבצת שלה (לשמאל וממורכזת לגובה), ואף פעם לא חורגת ממנה.
// אם היא לא נכנסת במשבצת אחת, היא תופסת שתי משבצות שלמות ברוחב (או יותר), שמתאחדות למשבצת אחת.
// הסדר שבו מנסים: שבירת השורות של הפיגמה ב-1 ואז 2 משבצות. אם עדיין לא נכנס:
// בלי השבירות של הפיגמה (is-reflowed), ומוסיפים משבצות לרוחב עד שנכנס.
// במחשב: בלי שינוי (CSS)
// =========================================
// (גם כותרות הסעיפים שבתוך התיאור, כמו Process ו-Looking Back ב-Leftovers)
const gridSectionTitles = document.querySelectorAll(".full-project-grid .section-title, .full-project-description .section-title");

if (gridSectionTitles.length) {
  const mobileScreen = window.matchMedia("(max-width: 1024px) and (orientation: portrait)");

  // האם הטקסט נכנס בתוך המלבן (בלי המסגרת והריווח הפנימי)
  function titleFits(title) {
    const style = getComputedStyle(title);
    const box = title.getBoundingClientRect();
    const innerRight = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
    const innerHeight = title.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const range = document.createRange();
    range.selectNodeContents(title);
    const lineRects = Array.from(range.getClientRects()).filter(function (rect) { return rect.width > 0; });
    const lineTops = new Set(lineRects.map(function (rect) { return Math.round(rect.top); }));
    const textRight = Math.max.apply(null, lineRects.map(function (rect) { return rect.right; }));
    const textHeight = lineTops.size * parseFloat(style.lineHeight || style.fontSize);
    // סובלנות קטנה: בראש כל שורה יש רווח ריק מעל האותיות (בערך 15% מגודל הפונט)
    return textRight <= innerRight + 0.5 && textHeight <= innerHeight + parseFloat(style.fontSize) * 0.15;
  }

  function fitSectionTitles() {
    gridSectionTitles.forEach(function (title) {
      title.classList.remove("is-reflowed", "is-single-line");
      title.style.removeProperty("--title-columns");
      if (!mobileScreen.matches) return;

      const style = getComputedStyle(title);
      const gridColumns = parseFloat(style.getPropertyValue("--grid-columns"));
      const startColumn = Math.floor(parseFloat(style.getPropertyValue("--column")));
      const maxColumns = Math.max(1, gridColumns - startColumn);

      // עמוד עם פריים מובייל בפיגמה קובע את רוחב המשבצת (--title-mobile-columns): קודם בשורה אחת,
      // ואם לא נכנס (מסך צר), עם השבירות של הפיגמה באותה משבצת. רק אם גם זה לא נכנס, מוסיפים משבצות
      // (בכל רוחב: קודם עם השבירות של הפיגמה, ואז בשורה אחת)
      const fixedColumns = parseFloat(style.getPropertyValue("--title-mobile-columns"));
      const tries = [];
      if (fixedColumns) {
        tries.push({ reflow: true, singleLine: true, columns: fixedColumns });
        tries.push({ reflow: false, columns: fixedColumns });
        for (let columns = fixedColumns + 1; columns <= maxColumns; columns++) {
          tries.push({ reflow: false, columns: columns });
          tries.push({ reflow: true, singleLine: true, columns: columns });
        }
      } else {
        for (let columns = 1; columns <= Math.min(2, maxColumns); columns++) tries.push({ reflow: false, columns: columns });
        for (let columns = 1; columns <= maxColumns; columns++) tries.push({ reflow: true, columns: columns });
      }

      for (const attempt of tries) {
        title.classList.toggle("is-reflowed", attempt.reflow);
        title.classList.toggle("is-single-line", Boolean(attempt.singleLine));
        title.style.setProperty("--title-columns", attempt.columns);
        if (titleFits(title)) break;
      }
    });
  }

  // הגריד מתחיל בדיוק על פיקסל שלם של המסך (מתחת לטקסט, שגובהו לא תמיד שלם),
  // כדי שקווי הגריד והמשבצות המאוחדות ייפלו בדיוק על אותם פיקסלים
  const gridPanel = document.querySelector(".full-project-panel");
  function snapGridToPixels() {
    gridPanel.style.paddingTop = "";
    if (!mobileScreen.matches) return;
    const pixel = 1 / window.devicePixelRatio;
    const top = gridPanel.getBoundingClientRect().top + window.scrollY;
    const extra = Math.ceil(top / pixel - 0.01) * pixel - top;
    if (extra > 0.001) gridPanel.style.paddingTop = extra + "px";
  }

  // The Perfect Crime במובייל: החפצים המאוירים ארוכים מהשורות שהיו להם במחשב,
  // אז כל מה שמתחתם יורד במספר השורות השלמות שחסרות (--elements-shift), והגריד מתארך באותו מספר
  const elementsBoard = document.querySelector(".elements-board");
  function shiftBelowElements() {
    if (!elementsBoard) return;
    document.documentElement.style.removeProperty("--elements-shift");
    if (!mobileScreen.matches) return;
    const cell = measureCell();
    const boardRows = elementsBoard.getBoundingClientRect().height / cell;
    const desktopRows = parseFloat(getComputedStyle(elementsBoard).getPropertyValue("--elements-board-rows"));
    const shift = Math.max(0, Math.ceil(boardRows - desktopRows - 0.01));
    document.documentElement.style.setProperty("--elements-shift", shift);
  }

  // גודל המשבצת בפיקסלים (מודדים אלמנט ברוחב --cell)
  function measureCell() {
    const cellProbe = document.createElement("div");
    cellProbe.style.width = "var(--cell)";
    gridPanel.appendChild(cellProbe);
    const cell = cellProbe.getBoundingClientRect().width;
    cellProbe.remove();
    return cell;
  }

  // עמודי הפרויקטים במובייל: שורות המשנה ופסקאות התיאור יושבות במשבצות מאוחדות בגריד.
  // שורות המשנה גבוהות בשורות שלמות, כמה שצריך כדי שהטקסט ייכנס.
  // מספר השורות נשמר במשתנה שכתוב ב-data-rows-var, וכל מה שמתחתיה יורד איתו (styles.css)
  const textBoxes = document.querySelectorAll("[data-rows-var]");
  const textBoxPadding = 4; // מרווח מינימלי מעל ומתחת לטקסט, בתוך המשבצת
  function sizeTextBoxes() {
    textBoxes.forEach(function (box) {
      document.documentElement.style.removeProperty(box.dataset.rowsVar);
    });
    if (!mobileScreen.matches) return;
    textBoxes.forEach(function (box) {
      const style = getComputedStyle(box);
      const cell = measureCell();
      const minRows = parseFloat(style.getPropertyValue(box.dataset.rowsVar)) || 1;
      if (!cell) return;
      const range = document.createRange();
      range.selectNodeContents(box);
      const textHeight = range.getBoundingClientRect().height;
      const border = parseFloat(style.borderTopWidth);
      let rows = Math.max(minRows, Math.ceil((textHeight + 2 * textBoxPadding + border) / cell - 0.01));
      // data-rows-exact (פסקאות התיאור): בדיוק כמה שהטקסט צריך (לפי גובה השורות), עם הריווח הפנימי
      // של הקובייה, כמו בפיגמה. מודדים את הקובייה בגובה אוטומטי.
      // הגובה מעוגל לפיקסל שלם של המסך, כדי שהחלק של הגריד שמתחתיה יתחיל על פיקסל שלם
      if (box.hasAttribute("data-rows-exact")) {
        const pixel = 1 / window.devicePixelRatio;
        box.style.height = "auto";
        const needed = box.getBoundingClientRect().height;
        box.style.height = "";
        const height = Math.ceil(needed / pixel - 0.01) * pixel;
        rows = (height - border) / cell;
      }
      document.documentElement.style.setProperty(box.dataset.rowsVar, rows);
    });
  }

  function layoutGrid() {
    sizeTextBoxes();
    shiftBelowElements();
    snapGridToPixels();
    fitSectionTitles();
  }

  layoutGrid();
  document.fonts.ready.then(layoutGrid);
  window.addEventListener("resize", layoutGrid);
}

// =========================================
// עמודי הפרויקטים: הבאנר הרץ (SAY HI / LET’S MAKE THINGS TOGETHER).
// Hover: הטקסט ורוד (CSS), והאותיות והכוכבים קופצים בגל סביב העכבר: מה שמתחת לעכבר
// קופץ ראשון, והקפיצה מתפשטת לשני הצדדים עם השהיה קלה בין אות לאות, ונחלשת
// ככל שהיא מתרחקת. כל עוד העכבר על הבאנר נשלח גל חדש מהמקום שלו, כך שהגל עוקב
// אחריו וממשיך לפעום כשהוא עוצר. כשהעכבר יוצא, הגלים שכבר יצאו מסתיימים והאותיות נוחתות.
// הבאנר ממשיך לרוץ כל הזמן (CSS). בטלפון: נגיעה מריצה גל אחד מהיר ואז עוברים לעמוד.
// Focus במקלדת: גל ממרכז הבאנר. ב-prefers-reduced-motion: בלי גל.
// =========================================
const contactBanners = document.querySelectorAll(".contact-banner");

contactBanners.forEach(function (banner) {
  const track = banner.querySelector(".contact-banner-track");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // התזמונים כמו בגל של LET’S PLAY בעמוד הבית
  const waveDuration = 900;     // משך קפיצה של אות אחת (מילישניות)
  const waveStagger = 60;       // ההשהיה בין אות לאות
  const fastDuration = 420;     // בנגיעה בטלפון: גל אחד מהיר
  const fastStagger = 30;
  const waveHeight = 0.45;      // כמה גבוה קופצים (חלק מגודל הטקסט)
  const waveReach = 5;          // כמה אותיות לכל צד הגל עדיין חזק (אחר כך הוא נחלש)
  const followDistance = 2;     // כמה אותיות העכבר צריך לזוז כדי שגל חדש ייצא מהמקום החדש
  const followGap = 150;        // הזמן המינימלי בין שני גלים כשהעכבר זז

  // מפצלים כל טקסט לאותיות, כדי שכל אות תקפוץ לבד
  banner.querySelectorAll(".contact-banner-text").forEach(function (text) {
    const letters = Array.from(text.textContent);
    text.textContent = "";
    letters.forEach(function (letter) {
      const span = document.createElement("span");
      span.className = "contact-banner-letter";
      span.textContent = letter;
      text.appendChild(span);
    });
  });

  // כל מה שקופץ: האותיות והכוכבים
  const items = Array.from(banner.querySelectorAll(".contact-banner-letter, .contact-banner-star"));
  let centers = [];   // מרכז כל פריט, ביחס לתחילת הפס שזז
  let letterStep = 0; // הרוחב הממוצע של אות (לחישוב ההשהיה בין אות לאות)

  function measure() {
    const trackLeft = track.getBoundingClientRect().left;
    centers = items.map(function (item) {
      const box = item.getBoundingClientRect();
      return box.left - trackLeft + box.width / 2;
    });
    const fontSize = parseFloat(getComputedStyle(banner.querySelector(".contact-banner-text")).fontSize);
    letterStep = fontSize * 0.65;
  }

  // צורת הקפיצה של אות (0 = במקום, 1 = למעלה), כמו ב-@keyframes toggle-wave:
  // קופצת, נוחתת, קפיצה קטנה, ונחה
  function bounce(progress) {
    const easeOut = function (t) { return 1 - (1 - t) * (1 - t); };
    const easeIn = function (t) { return t * t; };
    if (progress <= 0 || progress >= 0.58) return 0;
    if (progress < 0.22) return easeOut(progress / 0.22);
    if (progress < 0.42) return 1 - easeIn((progress - 0.22) / 0.2);
    if (progress < 0.5) return 0.15 * easeOut((progress - 0.42) / 0.08);
    return 0.15 * (1 - easeIn((progress - 0.5) / 0.08));
  }

  let waves = [];          // הגלים שיצאו: { x: איפה (ביחס לבאנר), start, duration, stagger }
  let source = null;       // מאיפה יוצאים הגלים עכשיו (העכבר או מרכז הבאנר), או null
  let lastWave = null;     // הגל האחרון שיצא מ-source
  let running = false;

  function sendWave(x, duration, stagger) {
    const wave = { x: x, start: performance.now(), duration: duration, stagger: stagger };
    waves.push(wave);
    return wave;
  }

  function animate() {
    const now = performance.now();
    // כל עוד יש source: גל חדש בכל סבב, או כשהעכבר זז מספיק
    if (source !== null) {
      const sinceLast = lastWave ? now - lastWave.start : Infinity;
      const moved = lastWave ? Math.abs(source - lastWave.x) / letterStep : Infinity;
      if (sinceLast >= waveDuration || (moved >= followDistance && sinceLast >= followGap)) {
        lastWave = sendWave(source, waveDuration, waveStagger);
      }
    }

    const bannerLeft = banner.getBoundingClientRect().left;
    const trackShift = track.getBoundingClientRect().left - bannerLeft;
    const fontSize = letterStep / 0.65;
    const reachPx = waveReach * letterStep;

    // גל נגמר כשהקפיצה הגיעה לאותיות הרחוקות וגם הן סיימו
    waves = waves.filter(function (wave) {
      return now - wave.start < wave.duration + (3 * reachPx / letterStep) * wave.stagger;
    });

    items.forEach(function (item, index) {
      const x = centers[index] + trackShift;
      let lift = 0;
      waves.forEach(function (wave) {
        const distance = Math.abs(x - wave.x);
        if (distance > 3 * reachPx) return;
        const delay = (distance / letterStep) * wave.stagger;
        const strength = Math.exp(-Math.pow(distance / reachPx, 2));
        lift = Math.max(lift, strength * bounce((now - wave.start - delay) / wave.duration));
      });
      item.style.translate = lift > 0.001 ? "0 " + (-lift * waveHeight * fontSize).toFixed(2) + "px" : "";
    });

    if (source !== null || waves.length > 0) {
      requestAnimationFrame(animate);
    } else {
      running = false;
    }
  }

  function start() {
    if (running) return;
    running = true;
    requestAnimationFrame(animate);
  }

  function pointerX(event) {
    return event.clientX - banner.getBoundingClientRect().left;
  }

  // העכבר על הבאנר: הגל עוקב אחריו
  banner.addEventListener("pointermove", function (event) {
    if (event.pointerType !== "mouse" || reducedMotion.matches) return;
    source = pointerX(event);
    start();
  });
  banner.addEventListener("pointerleave", function (event) {
    if (event.pointerType !== "mouse") return;
    source = null;
    lastWave = null;
  });

  // מקלדת: גל ממרכז הבאנר, כל עוד יש עליו פוקוס
  banner.addEventListener("focus", function () {
    if (!banner.matches(":focus-visible") || reducedMotion.matches) return;
    source = banner.clientWidth / 2;
    lastWave = null;
    start();
  });
  banner.addEventListener("blur", function () {
    if (banner.matches(":hover")) return;
    source = null;
    lastWave = null;
  });

  // בטלפון: נגיעה מריצה גל אחד מהיר מנקודת הנגיעה, ורק אחריו עוברים לעמוד
  let touchX = null;
  banner.addEventListener("pointerdown", function (event) {
    touchX = event.pointerType === "mouse" ? null : pointerX(event);
  });
  banner.addEventListener("click", function (event) {
    if (touchX === null || reducedMotion.matches || event.detail === 0) return;
    event.preventDefault();
    sendWave(touchX, fastDuration, fastStagger);
    start();
    const href = banner.href;
    touchX = null;
    setTimeout(function () { goToPage(href); }, fastDuration + 4 * fastStagger);
  });

  measure();
  if (document.fonts) document.fonts.ready.then(measure);
  window.addEventListener("resize", measure);
});

// =========================================
// עמודי פרויקט שבהם לתיאור יש גלילה משלו (כמו Leftovers):
// כשהגלילה של העמוד מתקרבת ל-What's Next, התיאור נגלל בעצמו עד השורה האחרונה,
// יחד עם הגלילה של העמוד, כך שכשהאזור התחתון מגיע כל הטקסט כבר גלוי
// והשורה האחרונה יושבת מעל What's Next. כשגוללים חזרה למעלה, התיאור חוזר
// למקום שבו הוא היה, והגלילה שלו פועלת כרגיל.
// =========================================
const descriptionScroll = document.querySelector(".full-project-description-scroll");
const projectPageScroll = document.querySelector(".full-project-scroll");
const bottomArea = document.querySelector(".next-projects");

if (descriptionScroll && projectPageScroll && bottomArea) {
  const minimumZone = 200;  // לפחות כמה פיקסלים של גלילת העמוד התיאור נגלל לאורכם
  let savedPosition = descriptionScroll.scrollTop;  // איפה התיאור היה לפני שהתחיל לרדת בעצמו
  let following = false;    // האם התיאור עכשיו נגלל יחד עם העמוד

  // גלילה רגילה של התיאור (לא בזמן שהוא נגלל בעצמו): זוכרים איפה הוא
  descriptionScroll.addEventListener("scroll", function () {
    if (!following) savedPosition = descriptionScroll.scrollTop;
  });

  function followPageScroll() {
    const maxPosition = descriptionScroll.scrollHeight - descriptionScroll.clientHeight;
    const remaining = maxPosition - savedPosition;
    if (maxPosition <= 0 || remaining <= 0) {
      following = false;
      return;
    }

    // האזור: מרגע שהרצועה נמצאת במרחק הזה מתחתית החלון, ועד שהיא מגיעה אליה
    const zone = Math.min(Math.max(remaining, minimumZone), window.innerHeight);
    const distance = bottomArea.getBoundingClientRect().top - window.innerHeight;
    const progress = Math.min(Math.max(1 - distance / zone, 0), 1);

    if (progress > 0) {
      following = true;
      // התחלה וסוף רכים
      const eased = progress * progress * (3 - 2 * progress);
      descriptionScroll.scrollTop = savedPosition + remaining * eased;
    } else if (following) {
      following = false;
      descriptionScroll.scrollTop = savedPosition;
    }
  }

  projectPageScroll.addEventListener("scroll", followPageScroll, { passive: true });
  window.addEventListener("resize", followPageScroll);
  followPageScroll();
}

// =========================================
// אינדקס הפרויקטים (projects.html): גלריה שגוללים למטה. במחשב ה-Hover וה-Focus ב-CSS.
// במובייל: בכל רגע תמונה אחת פעילה (is-selected), והתגיות שלה נפתחות (styles.css):
// התמונה שהמרכז שלה הכי קרוב למרכז האזור הגלוי מתחת לשורות הקבועות למעלה.
// מחשבים רק בגלילה ובשינוי גודל, ולא משנים שום דבר בגלילה עצמה.
// =========================================
const projectsGallery = document.querySelector(".projects-track");

if (projectsGallery) {
  const items = Array.from(projectsGallery.querySelectorAll(".projects-item"));
  const header = document.querySelector(".projects-page");
  const mobileScreen = window.matchMedia("(max-width: 1024px) and (orientation: portrait)");
  let active = null;
  let waiting = false;

  function setActive(item) {
    if (item === active) return;
    if (active) active.classList.remove("is-selected");
    active = item;
    if (active) active.classList.add("is-selected");
  }

  function updateActive() {
    waiting = false;
    if (!mobileScreen.matches) {
      setActive(null);
      return;
    }
    // מרכז האזור הגלוי: מתחת לשורות הקבועות ועד תחתית המסך
    const top = header.getBoundingClientRect().bottom;
    const center = (top + window.innerHeight) / 2;
    let closest = null;
    let closestDistance = Infinity;
    items.forEach(function (item) {
      const box = item.querySelector(".projects-image").getBoundingClientRect();
      const distance = Math.abs(box.top + box.height / 2 - center);
      if (distance < closestDistance) {
        closest = item;
        closestDistance = distance;
      }
    });
    setActive(closest);
  }

  // פעם אחת בכל פריים, גם כשיש הרבה אירועי גלילה
  function requestUpdate() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(updateActive);
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  updateActive();

  // חלופה לדפדפן בלי :has(): מסמנים את הפס כשהעכבר על תמונה (styles.css)
  projectsGallery.querySelectorAll(".projects-image").forEach(function (image) {
    image.addEventListener("mouseenter", function () { projectsGallery.classList.add("has-image-hover"); });
    image.addEventListener("mouseleave", function () { projectsGallery.classList.remove("has-image-hover"); });
  });
}

// =========================================
// עמוד Shunra: הצגת המוצרים.
// Hover על מוצר או על המספר שלו (רק עכבר) מוסיף לקבוצה is-hover:
// המוצר גדל ומוטה, המספר כתום והמלבן עם השם נפתח (styles.css).
// Focus מהמקלדת נראה בדיוק כמו Hover.
// בטלפון לרוחב (בלי עכבר): נגיעה במוצר או במספר פותחת, נגיעה נוספת סוגרת,
// ונגיעה במוצר אחר מעבירה אליו.
// במובייל (כולל טאבלט לאורך) ה-Hover נדלק לבד לפי הגלילה, כמו באינדקס:
// המוצר (או שורת המרצ'נדייז) שהמרכז שלו הכי קרוב למרכז האזור הגלוי מתחת לשורת ההמבורגר.
// בשורה הראשונה של המרצ'נדייז נדלקת הבנדנה, ובשנייה שקית הבד. אזור שכולו מחוץ למסך לא נדלק.
// נגיעה בפריט מעבירה אליו את ה-Hover, עד הגלילה הבאה. לא משנים שום דבר בגלילה עצמה.
// =========================================
const shunraProducts = document.querySelectorAll(".shunra-product");

if (shunraProducts.length) {
  const mousePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const mobileScreen = window.matchMedia("(max-width: 1024px) and (orientation: portrait)");
  let hoveredProduct = null;  // המוצר שהעכבר עליו
  let focusedProduct = null;  // המוצר שיש עליו פוקוס מהמקלדת
  let tappedProduct = null;   // המוצר שנפתח בנגיעה (בטלפון)
  let scrollProduct = null;   // המוצר שנדלק לפי הגלילה (במובייל)
  let waiting = false;

  function updateProducts() {
    shunraProducts.forEach(function (product) {
      const isOpen = product === hoveredProduct || product === focusedProduct || product === tappedProduct || product === scrollProduct;
      product.classList.toggle("is-hover", isOpen);
    });
  }

  // המועמדים להדלקה לפי הגלילה: כל מוצר לבד, וכל שורת מרצ'נדייז לפי שני הריבועים שלה
  const menuArea = document.querySelector(".shunra-products:not(.shunra-merch)");
  const merchArea = document.querySelector(".shunra-merch");
  const scrollAreas = [];
  if (menuArea) {
    scrollAreas.push(Array.from(menuArea.querySelectorAll(".shunra-product")).map(function (product) {
      return { product: product, parts: [product.querySelector(".shunra-product-image")] };
    }));
  }
  if (merchArea) {
    scrollAreas.push([
      { product: merchArea.querySelector(".shunra-merch--bandanas-1"), parts: [".shunra-merch--bandanas-1", ".shunra-merch--net-bag-2"] },
      { product: merchArea.querySelector(".shunra-merch--net-bag-1"), parts: [".shunra-merch--net-bag-1", ".shunra-merch--bandanas-2"] }
    ].map(function (row) {
      return { product: row.product, parts: row.parts.map(function (selector) { return merchArea.querySelector(selector + " .shunra-merch-square"); }) };
    }));
  }

  function updateScrollProduct() {
    waiting = false;
    let closest = null;
    if (mobileScreen.matches && !tappedProduct) {
      // מרכז האזור הגלוי: מתחת לשורת ההמבורגר הקבועה ועד תחתית המסך
      const topRow = document.querySelector(".full-project-top-row");
      const top = topRow ? topRow.getBoundingClientRect().bottom : 0;
      const center = (top + window.innerHeight) / 2;
      let closestDistance = Infinity;
      scrollAreas.forEach(function (area) {
        const boxes = area.map(function (item) {
          const rects = item.parts.map(function (part) { return part.getBoundingClientRect(); });
          const boxTop = Math.min.apply(null, rects.map(function (rect) { return rect.top; }));
          const boxBottom = Math.max.apply(null, rects.map(function (rect) { return rect.bottom; }));
          return { product: item.product, top: boxTop, bottom: boxBottom };
        });
        // אזור שכולו מחוץ למסך (או מתחת לשורה הקבועה) לא נדלק
        const isVisible = boxes.some(function (box) { return box.bottom > top && box.top < window.innerHeight; });
        if (!isVisible) return;
        boxes.forEach(function (box) {
          const distance = Math.abs((box.top + box.bottom) / 2 - center);
          if (distance < closestDistance) {
            closest = box.product;
            closestDistance = distance;
          }
        });
      });
    }
    if (closest === scrollProduct) return;
    scrollProduct = closest;
    updateProducts();
  }

  // פעם אחת בכל פריים, גם כשיש הרבה אירועי גלילה
  function requestScrollUpdate() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(updateScrollProduct);
  }

  // גלילה במובייל מחזירה את ההדלקה לפי המרכז
  function handleScroll() {
    if (mobileScreen.matches && tappedProduct) {
      tappedProduct = null;
      updateProducts();
    }
    requestScrollUpdate();
  }

  document.addEventListener("scroll", handleScroll, { capture: true, passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  updateScrollProduct();

  shunraProducts.forEach(function (product) {
    product.querySelectorAll("button").forEach(function (button) {
      button.addEventListener("pointerenter", function (event) {
        if (event.pointerType !== "mouse") return;
        hoveredProduct = product;
        updateProducts();
      });

      button.addEventListener("pointerleave", function (event) {
        if (event.pointerType !== "mouse" || hoveredProduct !== product) return;
        hoveredProduct = null;
        updateProducts();
      });

      button.addEventListener("focus", function () {
        if (!button.matches(":focus-visible")) return;
        focusedProduct = product;
        updateProducts();
      });

      button.addEventListener("blur", function () {
        if (focusedProduct !== product) return;
        focusedProduct = null;
        updateProducts();
      });

      // נגיעה בטלפון: פותחת, סוגרת, או מעבירה למוצר אחר.
      // במובייל הנגיעה רק מעבירה אליו (ה-Hover שנדלק לפי הגלילה נסגר)
      button.addEventListener("click", function () {
        if (mousePointer.matches) return;
        if (mobileScreen.matches) {
          tappedProduct = product;
          scrollProduct = null;
        } else {
          tappedProduct = tappedProduct === product ? null : product;
        }
        updateProducts();
      });
    });
  });
}

// =========================================
// עמוד Shunra: הפוסטרים.
// חמש תמונות באותה מסגרת (תמונה בלבד, לא כפתור), מתחלפות לפי הסדר בלופ, בהחלפה חדה,
// ואף פעם לא נעצרות. כל פוסטר מוצג --shunra-poster-interval (0.7 שניות),
// וכשהעכבר מעל הפריים --shunra-poster-hover-interval (1.4 שניות).
// =========================================
const shunraPosters = document.querySelector(".shunra-posters");

if (shunraPosters) {
  const posterImages = shunraPosters.querySelectorAll(".shunra-poster");
  const rootStyle = getComputedStyle(document.documentElement);
  const posterInterval = parseFloat(rootStyle.getPropertyValue("--shunra-poster-interval")) || 700;
  const posterHoverInterval = parseFloat(rootStyle.getPropertyValue("--shunra-poster-hover-interval")) || 1400;
  let currentPoster = 0;
  let isHovered = false;     // העכבר על הפריים

  function showPoster(index) {
    currentPoster = (index + posterImages.length) % posterImages.length;
    posterImages.forEach(function (image, imageIndex) {
      image.classList.toggle("is-shown", imageIndex === currentPoster);
    });
  }

  // מתזמן את ההחלפה הבאה, במהירות שמתאימה לרגע הזה
  function schedulePoster() {
    setTimeout(function () {
      showPoster(currentPoster + 1);
      schedulePoster();
    }, isHovered ? posterHoverInterval : posterInterval);
  }

  shunraPosters.addEventListener("pointerenter", function (event) {
    if (event.pointerType === "mouse") isHovered = true;
  });

  shunraPosters.addEventListener("pointerleave", function (event) {
    if (event.pointerType === "mouse") isHovered = false;
  });

  schedulePoster();
}

// =========================================
// דף 404: הכפתור "Back to the good stuff".
// חוזר לדף הקודם שבו המשתמש היה באתר. אם אין כזה (למשל נכנסו מקישור חיצוני),
// נשאר הקישור לאינדקס (projects.html) שכתוב ב-HTML.
// בלחיצה הכפתור מתכווץ, ורק אחרי --error-button-delay (150ms) עוברים לעמוד.
// =========================================
const errorBackButton = document.querySelector(".error-back-button");

if (errorBackButton) {
  // הדף הקודם: רק דף מתוך האתר, ולא הדף הזה עצמו
  if (document.referrer) {
    const previousPage = new URL(document.referrer);
    if (previousPage.origin === window.location.origin && previousPage.href !== window.location.href) {
      errorBackButton.href = previousPage.href;
    }
  }

  const pressDelay = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--error-button-delay")) || 150;

  errorBackButton.addEventListener("click", function (event) {
    // Cmd/Ctrl וכו': כמו קישור רגיל
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    errorBackButton.classList.add("is-pressed");
    setTimeout(function () {
      errorBackButton.classList.remove("is-pressed");
      goToPage(errorBackButton.href); // מעבר בין עמודים (page-transition.js)
    }, pressDelay);
  });
}

// =========================================
// מתחילים רק כשהמעבר בין העמודים נגמר לגמרי והקוביות נעלמו (page-transition.js).
// כניסה בלי מעבר (כתובת ישירה, רענון): אחרי startDelay (ברירת המחדל: --text-underline-start-delay).
// משותף לקווים התחתונים ולטקסט שמופיע שורה אחרי שורה
// =========================================
function whenPageVisible(callback, startDelay) {
  const root = document.documentElement;
  if (root.classList.contains("is-page-transition-done")) return callback();
  const transitionRunning = root.classList.contains("is-page-transition-arriving") || document.querySelector(".page-transition");
  if (transitionRunning) {
    document.addEventListener("pagetransitionend", callback, { once: true });
    return;
  }
  if (startDelay === undefined) startDelay = parseFloat(getComputedStyle(root).getPropertyValue("--text-underline-start-delay")) || 500;
  setTimeout(callback, startDelay);
}

// =========================================
// טקסט רץ שמופיע שורה אחרי שורה (רק במובייל, בעמודי הפרויקטים).
// כל שורה בתוך חלון בגובה השורה (text-line-window, overflow: hidden), והיא עולה
// למקומה מלמטה (text-line-slide). רק השורות מוסתרות: הקופסה והרקע שלה תמיד גלויים.
// שורה מתחילה לעלות ברגע שהיא נכנסת למסך (בתחתית שלו), ושורות שנכנסות יחד
// עולות אחת אחרי השנייה, עם --text-line-reveal-stagger ביניהן.
// השורות נמדדות לפי המיקום של כל אות על המסך, כך שהטקסט והשבירה שלו לא משתנים,
// ונמדדות מחדש כשגודל המסך משתנה. פסקה שכל השורות שלה הגיעו חוזרת לטקסט רגיל ונשארת גלויה.
// ב-prefers-reduced-motion ובמחשב: הטקסט גלוי מיד.
// lineRevealCovers(element): האם השורות של האלמנט כבר הגיעו למקומן (הקווים התחתונים מחכים להן)
// =========================================
const revealParagraphElements = document.querySelectorAll(".full-project-description p");
let lineRevealCovers = function () { return true; };
// הקווים התחתונים מחלקים מחדש את הטקסט שלהם לשורות, ואז החלונות נבנים מחדש (מוגדר כאן)
let refreshLineReveal = function () {};

if (revealParagraphElements.length) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealMobileScreen = window.matchMedia("(max-width: 1024px) and (orientation: portrait)");
  const revealRootStyle = getComputedStyle(document.documentElement);
  const revealStagger = parseFloat(revealRootStyle.getPropertyValue("--text-line-reveal-stagger")) || 60;
  const revealDuration = parseFloat(revealRootStyle.getPropertyValue("--text-line-reveal-duration")) || 350;

  // לכל פסקה: השורות שלה, כמה כבר נכנסו לתור וכמה כבר עלו.
  // generation מתחלף בכל בנייה מחדש, כדי שתזמונים ישנים לא יפעלו על חלונות שכבר לא קיימים
  const paragraphs = Array.from(revealParagraphElements).map(function (element) {
    return { element: element, lines: [], queuedLines: 0, shownLines: 0, generation: 0, done: false };
  });
  const lineOfSlide = new WeakMap(); // חלק של שורה ← השורה שלו
  let started = false;
  let nextRevealTime = 0;

  function revealActive() {
    return revealMobileScreen.matches && !reducedMotion.matches;
  }

  // מחזיר את הפסקה לטקסט רגיל (בלי חלונות)
  function unwrapParagraph(paragraph) {
    paragraph.element.querySelectorAll(".text-line-window").forEach(function (lineWindow) {
      lineWindow.replaceWith(lineWindow.textContent);
    });
    paragraph.element.normalize();
    paragraph.lines = [];
  }

  // בונה את החלונות: כל קטע טקסט שנמצא בשורה אחת נעטף בחלון משלו
  function wrapParagraph(paragraph) {
    unwrapParagraph(paragraph);
    const element = paragraph.element;
    if (element.getClientRects().length === 0) return false; // מוסתרת (display: none)

    // פסקה שהיא flex: כל התוכן עטוף ב-span אחד, אחרת כל חלון היה הופך לשורה נפרדת
    if (getComputedStyle(element).display.includes("flex") && !element.querySelector(":scope > .text-line-content")) {
      const content = document.createElement("span");
      content.className = "text-line-content";
      content.append(...element.childNodes);
      element.append(content);
    }

    const top = element.getBoundingClientRect().top;
    const textNodes = [];
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) textNodes.push(walker.currentNode);

    // הקטעים: בכל צומת טקסט, רצף אותיות באותה שורה
    const range = document.createRange();
    const pieces = [];
    textNodes.forEach(function (node) {
      let current = null;
      for (let i = 0; i < node.data.length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const rect = range.getClientRects()[0];
        if (!rect || rect.height === 0) continue;
        if (!current || rect.top > current.top + rect.height / 2) {
          current = { node: node, start: i, end: i + 1, top: rect.top, center: rect.top + rect.height / 2 - top, height: rect.height };
          pieces.push(current);
        } else {
          current.end = i + 1;
        }
      }
    });
    // בלי רווחים בקצוות של קטע (הם נשארים טקסט רגיל, כדי שהשבירה לא תשתנה)
    const usedPieces = pieces.filter(function (piece) {
      while (piece.start < piece.end && /\s/.test(piece.node.data[piece.start])) piece.start++;
      while (piece.end > piece.start && /\s/.test(piece.node.data[piece.end - 1])) piece.end--;
      return piece.end > piece.start;
    });

    // השורות: קטעים שהמרכז שלהם באותו גובה
    const centers = [];
    usedPieces.forEach(function (piece) {
      const sameLine = centers.some(function (center) { return Math.abs(center - piece.center) < piece.height / 2; });
      if (!sameLine) centers.push(piece.center);
    });
    centers.sort(function (a, b) { return a - b; });
    const lines = centers.map(function () { return { slides: [], arrived: false }; });

    // עוטפים מהסוף להתחלה, כדי שהמיקומים בכל צומת טקסט יישארו נכונים
    usedPieces.slice().reverse().forEach(function (piece) {
      const lineIndex = centers.findIndex(function (center) { return Math.abs(center - piece.center) < piece.height / 2; });
      const middle = piece.node.splitText(piece.start);
      middle.splitText(piece.end - piece.start);
      const lineWindow = document.createElement("span");
      lineWindow.className = "text-line-window";
      const slide = document.createElement("span");
      slide.className = "text-line-slide";
      middle.replaceWith(lineWindow);
      slide.append(middle);
      lineWindow.append(slide);
      lines[lineIndex].slides.push(slide);
      lineOfSlide.set(slide, lines[lineIndex]);
    });

    paragraph.lines = lines;
    return true;
  }

  // שורה עולה למקומה. כשהיא מגיעה, הקווים התחתונים שלה יכולים להצטייר
  function showLine(paragraph, lineIndex, generation) {
    if (paragraph.generation !== generation) return;
    const line = paragraph.lines[lineIndex];
    line.slides.forEach(function (slide) { slide.classList.add("is-shown"); });
    paragraph.shownLines = lineIndex + 1;
    setTimeout(function () {
      if (paragraph.generation !== generation) return;
      line.arrived = true;
      scheduleUnderlineCheck();
      // כל השורות הגיעו: הפסקה חוזרת לטקסט רגיל
      if (paragraph.lines.every(function (item) { return item.arrived; })) {
        paragraph.done = true;
        paragraph.generation++;
        unwrapParagraph(paragraph);
      }
    }, revealDuration);
  }

  // בונה מחדש את החלונות של כל הפסקאות. שורות שכבר עלו מופיעות מיד במקומן
  function wrapAll() {
    paragraphs.forEach(function (paragraph) {
      paragraph.generation++;
      paragraph.element.classList.remove("is-line-reveal-pending");
      if (paragraph.done || !revealActive()) {
        unwrapParagraph(paragraph);
        return;
      }
      if (!wrapParagraph(paragraph)) return; // מוסתרת: תיבנה כשתופיע
      if (paragraph.lines.length === 0) {
        paragraph.done = true;
        return;
      }
      paragraph.shownLines = Math.min(paragraph.shownLines, paragraph.lines.length);
      paragraph.queuedLines = paragraph.shownLines;
      paragraph.lines.slice(0, paragraph.shownLines).forEach(function (line) {
        line.arrived = true;
        line.slides.forEach(function (slide) { slide.classList.add("is-instant", "is-shown"); });
      });
      if (paragraph.shownLines === paragraph.lines.length) {
        paragraph.done = true;
        unwrapParagraph(paragraph);
      }
    });
    scheduleRevealCheck();
  }
  refreshLineReveal = wrapAll;

  // שורה שנכנסה למסך (גם כשקפצו מעליה) נכנסת לתור, לפי הסדר בפסקה
  let revealCheckScheduled = false;

  function checkLines() {
    revealCheckScheduled = false;
    if (!started || !revealActive()) return;
    const ready = [];
    paragraphs.forEach(function (paragraph) {
      if (paragraph.done) return;
      for (let i = paragraph.queuedLines; i < paragraph.lines.length; i++) {
        const lineWindow = paragraph.lines[i].slides[0].parentNode;
        if (!lineWindow.isConnected) return;
        const rect = lineWindow.getBoundingClientRect();
        if (rect.top >= window.innerHeight) return; // עוד לא נכנסה למסך
        ready.push({ paragraph: paragraph, lineIndex: i, top: rect.top, passed: rect.bottom <= 0 });
      }
    });
    ready.sort(function (a, b) { return a.top - b.top; }).forEach(function (item) {
      const paragraph = item.paragraph;
      paragraph.queuedLines = item.lineIndex + 1;
      const generation = paragraph.generation;
      // שורה שכבר עברה את המסך (קפצו מעליה): עולה מיד, בלי לעכב את השורות שבמסך
      if (item.passed) return showLine(paragraph, item.lineIndex, generation);
      const now = performance.now();
      const showAt = Math.max(now, nextRevealTime);
      nextRevealTime = showAt + revealStagger;
      setTimeout(function () { showLine(paragraph, item.lineIndex, generation); }, showAt - now);
    });
  }

  function scheduleRevealCheck() {
    if (revealCheckScheduled) return;
    revealCheckScheduled = true;
    requestAnimationFrame(checkLines);
  }

  lineRevealCovers = function (element) {
    if (!revealActive()) return true;
    return Array.from(element.querySelectorAll(".text-line-slide")).every(function (slide) {
      const line = lineOfSlide.get(slide);
      return !line || line.arrived;
    });
  };

  // ההסתרה מופעלת רק עכשיו, כשהסקריפט נטען (בלי JavaScript הטקסט גלוי).
  // עד שהחלונות נבנים (אחרי שהפונטים נטענו) רק הטקסט שקוף, והקופסה גלויה
  if (revealActive()) {
    paragraphs.forEach(function (paragraph) { paragraph.element.classList.add("is-line-reveal-pending"); });
  }

  document.addEventListener("scroll", scheduleRevealCheck, { capture: true, passive: true });
  window.addEventListener("resize", scheduleRevealCheck);

  textFontsReady.then(function () {
    wrapAll();
    // מתחילים מיד כשהמעבר בין העמודים נגמר, בלי השהיה נוספת
    whenPageVisible(function () {
      started = true;
      scheduleRevealCheck();
    }, 0);
  });

  // שינוי גודל המסך: השורות נמדדות מחדש (רק כשהרוחב משתנה, לא כששורת הכתובת בטלפון זזה)
  let revealLastWidth = window.innerWidth;
  let revealResizeTimer = null;
  window.addEventListener("resize", function () {
    if (window.innerWidth === revealLastWidth) return;
    revealLastWidth = window.innerWidth;
    clearTimeout(revealResizeTimer);
    revealResizeTimer = setTimeout(wrapAll, 150);
  });
  // מעבר בין מובייל למחשב (סיבוב הטלפון), ושינוי בהעדפת התנועה
  revealMobileScreen.addEventListener("change", wrapAll);
  reducedMotion.addEventListener("change", wrapAll);
}

// הקווים התחתונים בודקים שוב כששורה מופיעה (מוגדר בקוד של הקווים)
let scheduleUnderlineCheck = function () {};

// =========================================
// קו תחתון בטקסט הרץ (text-underline).
// כל ביטוי מתחלק לשורות (text-underline-line), וכל שורה היא קו נפרד.
// קו מצטייר משמאל לימין כשהשורה שלו עוברת 85% מגובה האזור הנראה (המסך או אזור הגלילה של התיאור).
// כמה קווים יחד (למשל בכניסה לעמוד): אחד אחרי השני, עם --text-underline-stagger ביניהם.
// קו שהצטייר נשאר. כשגודל החלון משתנה, החלוקה לשורות מחושבת מחדש,
// ומה שכבר הצטייר מופיע מיד. ב-prefers-reduced-motion כל הקווים מוצגים מיד.
// =========================================
const underlinePhraseElements = document.querySelectorAll(".text-underline");

if (underlinePhraseElements.length) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const underlineMobileScreen = window.matchMedia("(max-width: 1024px) and (orientation: portrait)");
  const staggerTime = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--text-underline-stagger")) || 240;

  // לכל ביטוי: הטקסט המקורי, ואילו אותיות כבר קיבלו קו
  const phrases = Array.from(underlinePhraseElements).map(function (element) {
    return { element: element, text: element.textContent, drawnLetters: new Array(element.textContent.length).fill(false) };
  });
  const lineInfo = new Map(); // שורה ← הביטוי שלה והאותיות שבה
  let started = false;
  let nextDrawTime = 0;

  // מחלק ביטוי לשורות לפי המיקום של כל אות על המסך. העטיפה לא משנה את השבירה לשורות
  function splitPhrase(phrase) {
    const element = phrase.element;
    element.textContent = phrase.text;
    const textNode = element.firstChild;
    if (!textNode || element.getClientRects().length === 0) return []; // מוסתר (למשל טקסט של מחשב במובייל)
    // data-underline="desktop" / "mobile": קו רק במחשב / רק במובייל. data-underline-desktop-end: במחשב הקו רק עד האות הזו
    const desktop = !underlineMobileScreen.matches;
    if (element.dataset.underline === "desktop" && !desktop) return [];
    if (element.dataset.underline === "mobile" && desktop) return [];
    const underlineEnd = desktop && element.dataset.underlineDesktopEnd ? Number(element.dataset.underlineDesktopEnd) : phrase.text.length;

    const range = document.createRange();
    const lines = [];
    let current = null;
    for (let i = 0; i < underlineEnd; i++) {
      range.setStart(textNode, i);
      range.setEnd(textNode, i + 1);
      const rect = range.getClientRects()[0];
      if (!rect) continue;
      if (!current || rect.top > current.top + rect.height / 2) {
        current = { start: i, end: i + 1, top: rect.top };
        lines.push(current);
      } else {
        current.end = i + 1;
      }
    }

    // בלי רווחים בקצוות של שורה
    lines.forEach(function (line) {
      while (line.start < line.end && phrase.text[line.start] === " ") line.start++;
      while (line.end > line.start && phrase.text[line.end - 1] === " ") line.end--;
    });

    const fragment = document.createDocumentFragment();
    const lineElements = [];
    let position = 0;
    lines.filter(function (line) { return line.end > line.start; }).forEach(function (line) {
      if (line.start > position) fragment.append(phrase.text.slice(position, line.start));
      const lineElement = document.createElement("span");
      lineElement.className = "text-underline-line";
      lineElement.textContent = phrase.text.slice(line.start, line.end);
      fragment.append(lineElement);
      lineElements.push(lineElement);
      lineInfo.set(lineElement, { phrase: phrase, start: line.start, end: line.end });
      position = line.end;
    });
    if (position < phrase.text.length) fragment.append(phrase.text.slice(position));
    element.textContent = "";
    element.append(fragment);
    return lineElements;
  }

  function drawLine(lineElement) {
    if (!lineElement.isConnected) return; // השורה חושבה מחדש בינתיים: השורה החדשה תצטייר במקומה
    lineElement.classList.add("is-drawn");
    const info = lineInfo.get(lineElement);
    for (let i = info.start; i < info.end; i++) info.phrase.drawnLetters[i] = true;
  }

  // קווים שנכנסים יחד מצטיירים אחד אחרי השני
  function queueLine(lineElement) {
    const now = performance.now();
    const drawAt = Math.max(now, nextDrawTime);
    nextDrawTime = drawAt + staggerTime;
    setTimeout(function () { drawLine(lineElement); }, drawAt - now);
  }

  // קו מצטייר כשהשורה עוברת 85% מגובה המסך (גם כשהיא בתוך אזור גלילה, כמו התיאור במחשב),
  // וגם כשקפצו מעליה בבת אחת. בודקים בכל גלילה (בכל אזור) ובכל שינוי גודל
  let waitingLines = [];
  let checkScheduled = false;

  function checkLines() {
    checkScheduled = false;
    if (!started) return;
    const drawLimit = window.innerHeight * 0.85;
    const ready = [];
    waitingLines = waitingLines.filter(function (lineElement) {
      if (!lineElement.isConnected) return false;
      const rect = lineElement.getClientRects()[0];
      if (!rect || rect.top > drawLimit) return true; // מוסתרת או עוד לא הגיעה
      if (!lineRevealCovers(lineElement)) return true; // השורה של הטקסט עוד לא הופיעה (במובייל)
      ready.push({ element: lineElement, rect: rect });
      return false;
    });
    ready
      .sort(function (a, b) { return a.rect.top - b.rect.top || a.rect.left - b.rect.left; })
      .forEach(function (item) { queueLine(item.element); });
  }

  function scheduleCheck() {
    if (checkScheduled) return;
    checkScheduled = true;
    requestAnimationFrame(checkLines);
  }

  document.addEventListener("scroll", scheduleCheck, { capture: true, passive: true });
  window.addEventListener("resize", scheduleCheck);
  scheduleUnderlineCheck = scheduleCheck;

  // מחלק את כל הביטויים לשורות. שורה שחלק ממנה כבר הצטייר: מופיעה מיד
  function splitAll() {
    lineInfo.clear();
    const waiting = [];
    phrases.forEach(function (phrase) {
      splitPhrase(phrase).forEach(function (lineElement) {
        const info = lineInfo.get(lineElement);
        const alreadyDrawn = phrase.drawnLetters.slice(info.start, info.end).some(Boolean);
        if (alreadyDrawn || reducedMotion.matches) {
          lineElement.classList.add("is-instant", "is-drawn");
          if (reducedMotion.matches) drawLine(lineElement);
        } else {
          waiting.push(lineElement);
        }
      });
    });

    // מרחק קו הבסיס מהחלק העליון של השורה, כדי למקם את הקו לפי הפיגמה
    phrases.forEach(function (phrase) {
      const firstLine = phrase.element.querySelector(".text-underline-line");
      if (!firstLine) return;
      const marker = document.createElement("span");
      marker.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      firstLine.append(marker);
      const baseline = marker.getBoundingClientRect().top - firstLine.getClientRects()[0].top;
      marker.remove();
      phrase.element.style.setProperty("--text-underline-baseline", baseline + "px");
    });

    waitingLines = waiting;
    scheduleCheck();
    refreshLineReveal(); // החלוקה של הקווים מחליפה את הטקסט שלהם, אז החלונות של השורות נבנים מחדש
  }

  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  fontsReady.then(function () {
    splitAll();
    whenPageVisible(function () {
      started = true;
      scheduleCheck();
    });
  });

  // שינוי גודל החלון: החלוקה לשורות מחושבת מחדש (רק כשהרוחב משתנה, לא כששורת הכתובת בטלפון זזה)
  let lastWidth = window.innerWidth;
  let resizeTimer = null;
  window.addEventListener("resize", function () {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(splitAll, 150);
  });
}
