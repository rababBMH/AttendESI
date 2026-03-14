import 'package:etudiant/features/planning/models/planning_model.dart';

abstract class PlanningState {}

/// État initial
class InitialState extends PlanningState {}

/// État de chargement
class LoadingState extends PlanningState {}

/// État chargé pour l'emploi du temps normal
class ScheduleLoadedState extends PlanningState {
  final List<PlanningModel> schedule;
  ScheduleLoadedState(this.schedule);
}

/// État chargé pour les examens
class ExamsLoadedState extends PlanningState {
  final List<PlanningModel> exams;
  ExamsLoadedState(this.exams);
}

/// État chargé pour les examens de remplacement
class ExamsRemplacementLoadedState extends PlanningState {
  final List<PlanningModel> examsRemplacement;
  ExamsRemplacementLoadedState(this.examsRemplacement);
}

/// État d'erreur
class ErrorState extends PlanningState {
  final String error;
  ErrorState(this.error);
}