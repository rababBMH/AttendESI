class ProfileModel {
  final String nom;
  final String prenom;
  final String? photoUrl;
  final String? willaya_naiss;
  final String? date_naissance;
  final String? situation;
  final int groupe;
  final String? specialite;

  ProfileModel({
    required this.nom,
    required this.prenom,
    this.photoUrl,
    this.willaya_naiss,
    this.date_naissance,
    this.situation,
    required this.groupe,
    this.specialite,
  });

  factory ProfileModel.fromJson(Map<String, dynamic> json) {
    return ProfileModel(
      nom: json['nom'] ?? "",
      prenom: json['prenom'] ?? "",
      photoUrl: json['photo_url'],
      willaya_naiss: json['willaya_naiss'],
      date_naissance: json['date_naissance'],
      situation: json['situation'],
      groupe: json['groupe'] ?? 1,
      specialite: json['specialite'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'nom': nom,
      'prenom': prenom,
      'photo_url': photoUrl,
      'willaya_naiss': willaya_naiss,
      'date_naissance': date_naissance,
      'situation': situation,
      'groupe': groupe,
      'specialite': specialite,
    };
  }

  int get niveau {
    if (situation == null) return 1;
    if (situation!.contains('1CPI')) return 1;
    if (situation!.contains('2CPI')) return 2;
    if (situation!.contains('3CSI')) return 3;
    if (situation!.contains('1CSI')) return 4;
    if (situation!.contains('2CSI')) return 5;
    return 1;
  }

  String get fullName => "$nom $prenom";

  String get formattedDate {
    if (date_naissance == null) return "";
    try {
      final date = DateTime.parse(date_naissance!);
      return "${date.day.toString().padLeft(2, '0')}-${date.month.toString().padLeft(2, '0')}-${date.year}";
    } catch (e) {
      return date_naissance!;
    }
  }
}
