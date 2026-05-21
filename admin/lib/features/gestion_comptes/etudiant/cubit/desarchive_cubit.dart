import 'package:admin/features/gestion_comptes/etudiant/cubit/desarchive_state.dart';
import 'package:admin/features/gestion_comptes/etudiant/repo/etudiant_repo.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class DesarchiveCubit extends Cubit<DesarchiveState> {
  final EtudiantRepo _repo;

  DesarchiveCubit(this._repo) : super(DesarcheiveEtudiantInitial());

  Future<void> archiveEtudiant(String authId) async {
    emit(DesarcheiveEtudiantLoading());
    final result = await _repo.archiveEtudiant(authId);
    result.fold(
      (error) => emit(DesarcheiveEtudiantError(error)),
      (_) => emit(DesarcheiveEtudiantSuccess()),
    );
  }
}
