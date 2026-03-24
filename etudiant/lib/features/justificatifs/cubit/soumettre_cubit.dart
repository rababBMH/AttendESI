import 'package:dartz/dartz.dart';

import 'package:etudiant/features/justificatifs/cubit/soumettre_state.dart';

import 'package:etudiant/features/justificatifs/repo/justificatis_repo.dart';

import 'package:flutter_bloc/flutter_bloc.dart';

class SoumettreCubit extends Cubit<SoumettreState> {
  SoumettreCubit(this.justificatifsRepo) : super((SoumettreInitial()));

  final JustificatifsRepo justificatifsRepo;

  Future<void> uploadJustification({
    required List<int> matiere,
    required String datedebutAbsence,
    required String datefinAbsence,
    required String typeJustification,
    required String raison,
    required String filePath,
  }) async {
    emit(SoumettreLoading());
    final Either<String, String> res = await justificatifsRepo
        .uploadJustificatif(
          matiere: matiere,

          datedebutAbsence: datedebutAbsence,
          datefinAbsence: datefinAbsence,
          typeJustification: typeJustification,
          raison: raison,
          filePath: filePath,
        );
    res.fold(
      (left) {
        emit(SoumettreError(left));
      },
      (right) {
        emit(SoumettreSuccess(right));
      },
    );
  }
}
