class NormalPlanning {
  final Agent? agent;
  final FiltersApplied? filtersApplied;
  final EmploiDuTemps? emploiDuTemps;

  NormalPlanning({this.agent, this.filtersApplied, this.emploiDuTemps});

  factory NormalPlanning.fromJson(Map<String, dynamic> json) {
    return NormalPlanning(
      agent: json['agent'] != null ? Agent.fromJson(json['agent']) : null,
      filtersApplied: json['filters_applied'] != null
          ? FiltersApplied.fromJson(json['filters_applied'])
          : null,
      emploiDuTemps: json['emploi_du_temps'] != null
          ? EmploiDuTemps.fromJson(json['emploi_du_temps'])
          : null,
    );
  }
}

class Agent {
  final String? nom;
  final String? prenom;
  final List<String>? niveauxAutorises;
  final String? cycleResponsable;

  Agent({this.nom, this.prenom, this.niveauxAutorises, this.cycleResponsable});

  factory Agent.fromJson(Map<String, dynamic> json) {
    return Agent(
      nom: json['nom'],
      prenom: json['prenom'],
      niveauxAutorises: (json['niveaux_autorises'] as List?)
          ?.map((e) => e.toString())
          .toList(),
      cycleResponsable: json['cycle_responsable'],
    );
  }
}

class FiltersApplied {
  final String? niveau;
  final String? specialite;

  FiltersApplied({this.niveau, this.specialite});

  factory FiltersApplied.fromJson(Map<String, dynamic> json) {
    return FiltersApplied(
      niveau: json['niveau'],
      specialite: json['specialite'],
    );
  }
}

class EmploiDuTemps {
  final Map<String, Niveau>? niveaux;

  EmploiDuTemps({this.niveaux});

  factory EmploiDuTemps.fromJson(Map<String, dynamic> json) {
    return EmploiDuTemps(
      niveaux: json.map((key, value) {
        if (value == null || value is! Map<String, dynamic>) {
          return MapEntry(key, Niveau(specialites: {}));
        }
        return MapEntry(key, Niveau.fromJson(value));
      }),
    );
  }
}

class Niveau {
  final Map<String, Specialite>? specialites;

  Niveau({this.specialites});

  factory Niveau.fromJson(Map<String, dynamic>? json) {
    if (json == null || json.isEmpty) {
      return Niveau(specialites: {});
    }

    return Niveau(
      specialites: json.map((key, value) {
        if (value == null || value is! Map<String, dynamic>) {
          return MapEntry(key, Specialite(jours: {}));
        }
        return MapEntry(key, Specialite.fromJson(value));
      }),
    );
  }
}

class Specialite {
  final Map<String, List<Seance>>? jours;

  Specialite({this.jours});

  factory Specialite.fromJson(Map<String, dynamic>? json) {
    if (json == null || json.isEmpty) {
      return Specialite(jours: {});
    }

    return Specialite(
      jours: json.map((key, value) {
        if (value == null || value is! List) {
          return MapEntry(key, []);
        }

        return MapEntry(
          key,
          value.map((e) => Seance.fromJson(e as Map<String, dynamic>)).toList(),
        );
      }),
    );
  }
}

class Seance {
  final String? jour;
  final DateTime? heureDebut;
  final DateTime? heureFin;
  final String? typeSeance;
  final String? salle;
  final String? situation;
  final String? specialite;
  final List<String>? groupe;
  final String? section;
  final Matiere? matiere;
  final Professeur? professeur;

  Seance({
    this.jour,
    this.heureDebut,
    this.heureFin,
    this.typeSeance,
    this.salle,
    this.situation,
    this.specialite,
    this.groupe,
    this.section,
    this.matiere,
    this.professeur,
  });

  factory Seance.fromJson(Map<String, dynamic> json) {
    return Seance(
      jour: json['jour'],
      heureDebut: json['heureDebut'] != null
          ? DateTime.tryParse(json['heureDebut'])
          : null,
      heureFin: json['heureFin'] != null
          ? DateTime.tryParse(json['heureFin'])
          : null,
      typeSeance: json['typeSeance'],
      salle: json['salle'],
      situation: json['situation'],
      specialite: json['specialite'],
      groupe: (json['groupe'] as List?)?.map((e) => e.toString()).toList(),
      section: json['section'],
      matiere: json['matiere'] != null && json['matiere'] is Map
          ? Matiere.fromJson(json['matiere'])
          : null,
      professeur: json['professeur'] != null && json['professeur'] is Map
          ? Professeur.fromJson(json['professeur'])
          : null,
    );
  }
}

class Matiere {
  final String? nomMatiere;

  Matiere({this.nomMatiere});

  factory Matiere.fromJson(Map<String, dynamic> json) {
    return Matiere(nomMatiere: json['nom_matiere']);
  }
}

class Professeur {
  final String? nom;
  final String? prenom;

  Professeur({this.nom, this.prenom});

  factory Professeur.fromJson(Map<String, dynamic> json) {
    return Professeur(nom: json['nom'], prenom: json['prenom']);
  }
}
