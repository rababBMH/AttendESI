class EndPoints {
  static const baseUrl = "https://attendesi.onrender.com";
  static const login = "/auth-prof/logIn";
  static const sendOtp = "/auth-prof/send-otp";
  static const verifyOtp = "/auth-prof/verify-reset-otp";
  static const changepassword = "/auth-prof/reset-password";
  static const refreshtoken = "/auth-prof/refresh";
  static const updatePassword = "/auth-prof/update-password";
  static const contactAdmin = "/contacter-admin/sendProfToAdmin";
  static const getProfile = "/get-profile/profileProf";
  static const logout = "/auth-prof/logOut";
  static const niveau = "/absence/niveaux";
  static const specialite = "/absence/specialites";
  static const module = "/absence/matieres";
  static const groupe = "/absence/groupes";

  static const edit = "/absence/modifier";
  static const editetudiant = "/absence/edit-list";

  static const marquerabsence = "/absence/marquerAbsences";
  static const marqueretudiant = "/absence/etudiants";
  static const notification = "/notifications/my-inbox";
  static const stats = "/get-profile/dashboard/prof-stats";
  // static String mySchedule = "/emploi/my-schedule";
  // static String myExams = "/emploi/my-exams";
  // static String myExamsRemplacement = "/emploi/my-exams-remplacement";
}
