import 'package:dartz/dartz.dart';

import 'package:etudiant/features/justificatifs/cubit/update_state.dart';

import 'package:etudiant/features/justificatifs/repo/justificatis_repo.dart';

import 'package:flutter_bloc/flutter_bloc.dart';

class UpdateCubit extends Cubit<UpdateState> {
  UpdateCubit(this.justificatifsRepo) : super((Updateinitial()));

  final JustificatifsRepo justificatifsRepo;

  Future<void> updateJustification({
    required String id,
    required String matiere,
    required String dateAbsence,
    required String typeJustification,
    required String raison,
    required String filePath,
  }) async {
    emit(UpdateLoadingState());
    final Either<String, String> res = await justificatifsRepo
        .updatejustification(
          id,
          matiere: matiere,
          dateAbsence: dateAbsence,
          typeJustification: typeJustification,
          raison: raison,
          filePath: filePath,
        );
    res.fold(
      (left) {
        emit(UpdateErrorState(left));
      },
      (right) {
        emit(UpdateSuccessState(right));
      },
    );
  }
}
