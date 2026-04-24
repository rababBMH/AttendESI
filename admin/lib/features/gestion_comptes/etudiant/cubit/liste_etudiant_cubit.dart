import 'package:admin/features/gestion_comptes/etudiant/cubit/liste_etudiant_state.dart';
import 'package:admin/features/gestion_comptes/etudiant/models/etudiant_model.dart';
import 'package:admin/features/gestion_comptes/etudiant/repo/etudiant_repo.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class EtudiantCubit extends Cubit<EtudiantState> {
  final EtudiantRepo _repo;

  EtudiantCubit(this._repo) : super(EtudiantInitial());

  Future<void> loadEtudiants() async {
    emit(EtudiantLoading());
    final result = await _repo.getEtudiants();
    result.fold(
      (error) => emit(EtudiantError(error)),
      (list) => emit(EtudiantLoaded(etudiants: list)),
    );
  }

  void search(String query) {
    final current = state;
    if (current is! EtudiantLoaded) return;
    if (query.trim().isEmpty) {
      emit(EtudiantLoaded(etudiants: current.etudiants));
      return;
    }
    final q = query.toLowerCase();
    final filtered = current.etudiants.where((e) {
      return e.fullName.toLowerCase().contains(q) ||
          e.email.toLowerCase().contains(q) ||
          e.matricule.toLowerCase().contains(q) ||
          e.niveau.toLowerCase().contains(q);
    }).toList();
    emit(EtudiantLoaded(etudiants: current.etudiants, filtered: filtered));
  }

  void removeLocally(String authId) {
    final current = state;
    if (current is! EtudiantLoaded) return;
    final updated = current.etudiants.where((e) => e.authId != authId).toList();
    emit(EtudiantLoaded(etudiants: updated));
  }

  void rollback(EtudiantModel student) {
    final current = state;
    if (current is! EtudiantLoaded) return;
    emit(EtudiantLoaded(etudiants: [...current.etudiants, student]));
  }
}
