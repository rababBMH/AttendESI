import 'package:admin/features/gestion_comptes/etudiant/cubit/archive_etudiant_liste_state.dart';
import 'package:admin/features/gestion_comptes/etudiant/models/etudiant_model.dart';
import 'package:admin/features/gestion_comptes/etudiant/repo/etudiant_repo.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class Archeiveliste extends Cubit<EtudiantArcheive> {
  final EtudiantRepo _repo;

  Archeiveliste(this._repo) : super(EtudiantArcheiveInitial());

  Future<void> loadEtudiants() async {
    emit(EtudiantArcheiveLoading());
    final result = await _repo.getarchiveEtudiants();
    result.fold(
      (error) => emit(EtudiantArcheiveError(error)),
      (list) => emit(EtudiantArcheiveLoaded(etudiants: list)),
    );
  }

  void removeLocally(String authId) {
    final current = state;
    if (current is! EtudiantArcheiveLoaded) return;
    final updated = current.etudiants.where((e) => e.authId != authId).toList();
    emit(EtudiantArcheiveLoaded(etudiants: updated));
  }

  void rollback(EtudiantModel student) {
    final current = state;
    if (current is! EtudiantArcheiveLoaded) return;
    emit(EtudiantArcheiveLoaded(etudiants: [...current.etudiants, student]));
  }
}
