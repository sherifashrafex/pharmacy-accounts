/* إعدادات مزامنة Google Drive — نفس القيم اللي في sync-config.js على الكمبيوتر.
   مفيش أي سر هنا: التطبيق public client وبيستخدم PKCE. من غير السطور دي الصفحة ما تعرفش
   إن المزامنة على Google Drive أصلاً، وبتقول «مش متاحة» — وده اللي كان بيحصل على الموبايل. */
window.PHARMACY_SYNC_CONFIG={
 provider:'google',
 clientId:'126625065062-ealcaglovcj7p2rrs7r4fc2qn7a2sei6.apps.googleusercontent.com',
 clientIdDesktop:'126625065062-4ahk6u06541la29cqr1umvuohenm2nvk.apps.googleusercontent.com',
 scopes:'openid email https://www.googleapis.com/auth/drive.file',
 webRedirect:'https://sherifashrafex.github.io/pharmacy-accounts/',
 loopbackPorts:[47821,47822],
 dataFile:'pharmacy-data.json',
 folderName:'حسابات الصيدلية'
};