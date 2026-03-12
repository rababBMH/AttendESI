import 'package:dartz/dartz.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:etudiant/features/home/cubit/profile_state.dart';
import 'package:etudiant/features/home/models/profile_model.dart';
import 'package:etudiant/features/home/repo/profile_api.dart';

class ProfileCubit extends Cubit<ProfileState> {
  ProfileCubit(this.profileApi) : super(ProfileInitialState());

  final ProfileApi profileApi;

  Future<void> refreshProfile() async {
    emit(ProfileLoadingState());
    final Either<String, ProfileModel> res = await profileApi.getProfile();
    res.fold(
      (left) {
        emit(ProfileErrorState(left));
      },
      (right) {
        emit(ProfileSuccessState(right));
      },
    );
  }

 
}
