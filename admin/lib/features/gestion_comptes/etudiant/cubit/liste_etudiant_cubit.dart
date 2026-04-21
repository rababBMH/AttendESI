import 'package:admin/features/gestion_comptes/etudiant/cubit/liste_etudiant_state.dart';
import 'package:admin/features/gestion_comptes/etudiant/repo/etudiant_repo.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class EtudiantCubit extends Cubit<EtudiantState> {
  final EtudiantRepo repo;

  EtudiantCubit(this.repo) : super(EtudiantInitial());

  Future<void> loadEtudiants() async {
    emit(EtudiantLoading());
    final result = await repo.getEtudiants();
    result.fold(
      (error) => emit(EtudiantError(error)),
      (list) => emit(EtudiantLoaded(etudiants: list)),
    );
  }
}
