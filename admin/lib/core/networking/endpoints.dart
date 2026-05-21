class EndPoints {
  static const baseUrl = "https://attendesi.onrender.com";
  static const login = "/auth-admin/logIn";
  static const refreshtoken = "/auth-admin/refresh";
  static const getTableauBord = "/admin/dashboard/stats";
  static const getNiveaux = "/admin/dashboard/dashboard/filters/niveaux";
  static const getSpecialites =
      "/admin/dashboard/dashboard/filters/specialites";
  static const getChart = "/admin/dashboard/dashboard/absences-chart";
  static const getProfile = "/admin/profil/profile";
  static const listeetudiant = "/admin/etudiants/liste";
  static const String getAdminNotifications = '/admin/notification';
  static const String markNotificationRead = '/admin/notification/mark-read';
  static const String sendPersonalNotification =
      '/admin/notification/envoyer-notification-personnelle';
  static const changeMdp = "/auth-admin/update-password";
  static const logout = "/auth-admin/logOut";
  static const archiveetudiant = "/admin/etudiants/archive";
  static const deleteetudiant = "/admin/etudiants/delete";
  static const updateEtudiant = "/admin/etudiants";
  static const addetudiant = "/admin/etudiants/creerCompte";
  static const archiveetudiantliste = "/admin/etudiants/archives";
  static const desarchive = "/admin/etudiants/restore";
  static String emploiNormal(String niveau) =>
      '/admin/Emploi/admin/affichage/$niveau';
  static String emploiExamens(String niveau) => '/admin/Emploi/examens/$niveau';
  static String emploiRemplacement(String niveau) =>
      '/admin/Emploi/examensRemplacement/$niveau';

      static const String exclusionAlerteListe = '/admin/Exclusion/alerte-liste';
}
