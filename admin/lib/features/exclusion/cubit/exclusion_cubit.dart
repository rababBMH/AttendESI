import 'package:admin/features/exclusion/cubit/exclusion_state.dart';
import 'package:admin/features/exclusion/repo/exclusion_repo.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class ExclusionCubit extends Cubit<ExclusionState> {
  final ExclusionRepo _repo;

  ExclusionCubit(this._repo) : super(ExclusionInitial());

  Future<void> loadAlerteList() async {
    emit(ExclusionLoading());
    final result = await _repo.getAlerteList();
    result.fold(
      (error) => emit(ExclusionError(error)),
      (data) => emit(
        ExclusionLoaded(etudiants: data.etudiantsEnAlerte ?? []),
      ),
    );
  }

  void search(String query) {
    final current = state;
    if (current is! ExclusionLoaded) return;
    if (query.trim().isEmpty) {
      emit(ExclusionLoaded(etudiants: current.etudiants));
      return;
    }
    final q = query.toLowerCase();
    final filtered = current.etudiants.where((e) {
      return (e.nom?.toLowerCase().contains(q) ?? false) ||
          (e.prenom?.toLowerCase().contains(q) ?? false) ||
          (e.module?.toLowerCase().contains(q) ?? false) ||
          (e.enseignant?.toLowerCase().contains(q) ?? false);
    }).toList();
    emit(ExclusionLoaded(etudiants: current.etudiants, filtered: filtered));
  }
}