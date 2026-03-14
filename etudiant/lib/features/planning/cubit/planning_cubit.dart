import 'package:dartz/dartz.dart';
import 'package:etudiant/features/planning/repo/planning_api.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:etudiant/features/planning/models/planning_model.dart';
import 'package:etudiant/features/planning/cubit/planning_state.dart';

class PlanningCubit extends Cubit<PlanningState> {
  final PlanningRepo planningRepo;
  PlanningCubit(this.planningRepo) : super(InitialState());

  /// Récupérer l'emploi du temps normal
  Future<void> fetchSchedule() async {
    emit(LoadingState());
    final Either<String, List<PlanningModel>> res =
        await planningRepo.getMySchedule();
    res.fold(
      (left) => emit(ErrorState(left)),
      (right) => emit(ScheduleLoadedState(right)),
    );
  }

  /// Récupérer les examens
  Future<void> fetchExams() async {
    emit(LoadingState());
    final Either<String, List<PlanningModel>> res =
        await planningRepo.getMyExams();
    res.fold(
      (left) => emit(ErrorState(left)),
      (right) => emit(ExamsLoadedState(right)),
    );
  }

  /// Récupérer les examens de remplacement
  Future<void> fetchExamsRemplacement() async {
    emit(LoadingState());
    final Either<String, List<PlanningModel>> res =
        await planningRepo.getMyExamsRemplacement();
    res.fold(
      (left) => emit(ErrorState(left)),
      (right) => emit(ExamsRemplacementLoadedState(right)),
    );
  }

}