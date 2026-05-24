class GenerateQrModel {
  final int matiereId;
  final int groupe;
  final String niveau;
  final String specialite;
  final String heureDebut;
  final double profLat;
  final double profLng;

  GenerateQrModel({
    required this.matiereId,
    required this.groupe,
    required this.niveau,
    required this.specialite,
    required this.heureDebut,
    required this.profLat,
    required this.profLng,
  });

  Map<String, dynamic> toJson() => {
    'matiereId': matiereId,
    'groupe': groupe,
    'niveau': niveau,
    'specialite': specialite,
    'heureDebut': heureDebut,
    'profLat': profLat,
    'profLng': profLng,
  };
}
