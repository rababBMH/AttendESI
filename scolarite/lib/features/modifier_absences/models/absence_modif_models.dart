class AbsenceModifModels {
  int? totalLignes;
  int? totalInscrits;
  int? totalAbsents;
  List<Absence>? absences;

  AbsenceModifModels({
    this.totalLignes,
    this.totalInscrits,
    this.totalAbsents,
    this.absences,
  });

  factory AbsenceModifModels.fromJson(Map<String, dynamic> json) {
    return AbsenceModifModels(
      totalLignes: json['totalLignes'],
      totalInscrits: json['totalInscrits'],
      totalAbsents: json['totalAbsents'],
      absences: json['absences'] != null
          ? List<Absence>.from(
              json['absences'].map((x) => Absence.fromJson(x)),
            )
          : [],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'totalLignes': totalLignes,
      'totalInscrits': totalInscrits,
      'totalAbsents': totalAbsents,
      'absences': absences != null
          ? absences!.map((x) => x.toJson()).toList()
          : [],
    };
  }
}

class Absence {
  int? absenceId;
  int? examenId;
  String? salle;
  String? niveau;
  String? module;
  String? specialite;
  String? typeSeance;
  DateTime? date;
  String? heureDebut;
  int? effectif;
  int? nbAbsents;

  Absence({
    this.absenceId,
    this.examenId,
    this.salle,
    this.niveau,
    this.module,
    this.specialite,
    this.typeSeance,
    this.date,
    this.heureDebut,
    this.effectif,
    this.nbAbsents,
  });

  factory Absence.fromJson(Map<String, dynamic> json) {
    return Absence(
      absenceId: json['absenceId'],
      examenId: json['examenId'],
      salle: json['salle'],
      niveau: json['niveau'],
      module: json['module'],
      specialite: json['specialite'],
      typeSeance: json['typeSeance'],
      date: json['date'] != null ? DateTime.parse(json['date']) : null,
      heureDebut: json['heureDebut'],
      effectif: json['effectif'],
      nbAbsents: json['nbAbsents'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'absenceId': absenceId,
      'examenId': examenId,
      'salle': salle,
      'niveau': niveau,
      'module': module,
      'specialite': specialite,
      'typeSeance': typeSeance,
      'date': date?.toIso8601String(),
      'heureDebut': heureDebut,
      'effectif': effectif,
      'nbAbsents': nbAbsents,
    };
  }
}