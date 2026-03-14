class PlanningModel  {
    int? id;
    String? jour;
    DateTime? heureDebut;
    DateTime? heureFin;
    String? salle;
    String? typeSeance;
    String? type;
    String? nomMatiere;
    String? nomProfesseur;

    PlanningModel ({
        this.id,
        this.jour,
        this.heureDebut,
        this.heureFin,
        this.salle,
        this.typeSeance,
        this.type,
        this.nomMatiere,
        this.nomProfesseur,
    });

 factory PlanningModel.fromJson(Map<String, dynamic> json) {
  return PlanningModel(
    id: json['id'],
    jour: json['jour'],
    heureDebut: DateTime.tryParse(json['heureDebut'] ?? ''),
    heureFin: DateTime.tryParse(json['heureFin'] ?? ''),
    salle: json['salle'],
    typeSeance: json['typeSeance'],
    type: json['type'],
    nomMatiere: json['nomMatiere'],
    nomProfesseur: json['nomProfesseur'],
  );
}

  static List<PlanningModel> fromList(dynamic jsonData) {
    if (jsonData is List) {
      return jsonData.map((item) => PlanningModel.fromJson(item)).toList();
    }
    return [];
  }
 
}


