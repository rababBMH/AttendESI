import 'package:etudiant/features/planning/models/planning_model.dart';

class PlanningState {
  final List<PlanningModel> schedule;
  final List<PlanningModel> exams;
  final List<PlanningModel> remplacements;

  final bool isLoadingSchedule;
  final bool isLoadingExams;
  final bool isLoadingRemplacement;

  final String? error;

  const PlanningState({
    this.schedule = const [],
    this.exams = const [],
    this.remplacements = const [],
    this.isLoadingSchedule = false,
    this.isLoadingExams = false,
    this.isLoadingRemplacement = false,
    this.error,
  });

  PlanningState copyWith({
    List<PlanningModel>? schedule,
    List<PlanningModel>? exams,
    List<PlanningModel>? remplacements,
    bool? isLoadingSchedule,
    bool? isLoadingExams,
    bool? isLoadingRemplacement,
    String? error,
  }) {
    return PlanningState(
      schedule: schedule ?? this.schedule,
      exams: exams ?? this.exams,
      remplacements: remplacements ?? this.remplacements,
      isLoadingSchedule: isLoadingSchedule ?? this.isLoadingSchedule,
      isLoadingExams: isLoadingExams ?? this.isLoadingExams,
      isLoadingRemplacement:
          isLoadingRemplacement ?? this.isLoadingRemplacement,
      error: error ?? this.error,
    );
  }
}