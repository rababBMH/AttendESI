class ExamenModel {
  final String matiere;
  final String horaire;
  final String salle;
  final String type;
  final String specialite;
  final List<String> responsables; 
  final List<String> surveillants;

  const ExamenModel({
    required this.matiere,
    required this.horaire,
    required this.salle,
    required this.type,
    required this.specialite,
    required this.responsables,
    required this.surveillants,
  });

  factory ExamenModel.fromJson(Map<String, dynamic> json) {
    return ExamenModel(
      matiere: json['matiere'] as String,
      horaire: json['horaire'] as String,
      salle: json['salle'] as String,
      type: json['type'] as String,
      specialite: json['specialite'] as String,
      responsables: List<String>.from(json['responsables']),
      surveillants: List<String>.from(json['surveillants']),
    );
  }

  Map<String, dynamic> toJson() => {
    'matiere': matiere,
    'horaire': horaire,
    'salle': salle,
    'type': type,
    'specialite': specialite,
    'responsables': responsables,
    'surveillants': surveillants,
  };
}


class EmploiExamenModel {
  final Map<String, List<ExamenModel>> examens;

  const EmploiExamenModel({required this.examens});

  factory EmploiExamenModel.fromJson(Map<String, dynamic> json) {
    final map = <String, List<ExamenModel>>{};
    json.forEach((date, slots) {
      map[date] = (slots as List)
          .map((s) => ExamenModel.fromJson(s as Map<String, dynamic>))
          .toList();
    });
    return EmploiExamenModel(examens: map);
  }

  static String formatDateKey(String isoKey) {
    try {
      final dt = DateTime.parse(isoKey);
      const jours = [
        'Lundi', 'Mardi', 'Mercredi', 'Jeudi',
        'Vendredi', 'Samedi', 'Dimanche',
      ];
      final jourLabel = jours[dt.weekday - 1];
      final dd = dt.day.toString().padLeft(2, '0');
      final mm = dt.month.toString().padLeft(2, '0');
      final yyyy = dt.year.toString();
      return '$jourLabel $dd/$mm/$yyyy';
    } catch (_) {
      return isoKey;
    }
  }
}