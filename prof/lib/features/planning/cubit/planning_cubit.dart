/*import 'package:dartz/dartz.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:prof/features/planning/models/planning_model.dart';
import 'package:prof/features/planning/repo/planning_api.dart' show PlanningRepo;

import 'planning_state.dart';

class PlanningCubit extends Cubit<PlanningState> {
  final PlanningRepo planningRepo;

  PlanningCubit(this.planningRepo) : super(const PlanningState());

  /// Fetch normal schedule
  Future<void> fetchSchedule() async {
    emit(state.copyWith(isLoadingSchedule: true));

    final Either<String, List<PlanningModel>> res =
        await planningRepo.getMySchedule();

    res.fold(
      (error) => emit(state.copyWith(
        error: error,
        isLoadingSchedule: false,
      )),
      (data) => emit(state.copyWith(
        schedule: data,
        isLoadingSchedule: false,
      )),
    );
  }

  /// Fetch exams
  Future<void> fetchExams() async {
    emit(state.copyWith(isLoadingExams: true));

    final Either<String, List<PlanningModel>> res =
        await planningRepo.getMyExams();

    res.fold(
      (error) => emit(state.copyWith(
        error: error,
        isLoadingExams: false,
      )),
      (data) => emit(state.copyWith(
        exams: data,
        isLoadingExams: false,
      )),
    );
  }

  /// Fetch replacement exams
  Future<void> fetchExamsRemplacement() async {
    emit(state.copyWith(isLoadingRemplacement: true));

    final Either<String, List<PlanningModel>> res =
        await planningRepo.getMyExamsRemplacement();

    res.fold(
      (error) => emit(state.copyWith(
        error: error,
        isLoadingRemplacement: false,
      )),
      (data) => emit(state.copyWith(
        remplacements: data,
        isLoadingRemplacement: false,
      )),
    );
  }
}
*/
