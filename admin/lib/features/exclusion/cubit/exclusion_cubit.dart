import 'package:admin/features/exclusion/cubit/exclusion_state.dart';
import 'package:admin/features/exclusion/repo/exclusion_repo.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class ExclusionCubit extends Cubit<ExclusionState> {
  final ExclusionRepo _repo;

  // Garde l'état de la liste en mémoire pour y revenir après le dossier
  ExclusionLoaded? _lastLoaded;

  ExclusionCubit(this._repo) : super(ExclusionInitial());

  // ── Liste des alertes ────────────────────────────────────────────────────

  Future<void> loadAlerteList() async {
    emit(ExclusionLoading());
    final result = await _repo.getAlerteList();
    result.fold(
      (error) => emit(ExclusionError(error)),
      (data) {
        _lastLoaded = ExclusionLoaded(
          etudiants: data.etudiantsEnAlerte ?? [],
        );
        emit(_lastLoaded!);
      },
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

  // ── Dossier détaillé ────────────────────────────────────────────────────

  Future<void> loadDossier({
    required String authId,
    required String matiereId,
  }) async {
    emit(DossierLoading());
    final result = await _repo.getDossier(
      authId: authId,
      matiereId: matiereId,
    );
    result.fold(
      (error) => emit(DossierError(error)),
      (data) => emit(DossierLoaded(data)),
    );
  }

  /// Revenir à l'état liste après fermeture du dialog
  void backToList() {
    if (_lastLoaded != null) emit(_lastLoaded!);
  }
}