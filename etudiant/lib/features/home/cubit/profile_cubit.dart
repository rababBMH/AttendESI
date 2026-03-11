import 'package:dartz/dartz.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:etudiant/features/home/cubit/profile_state.dart';
import 'package:etudiant/features/home/models/profile_model.dart';
import 'package:etudiant/features/home/repo/profile_api.dart';

class ProfileCubit extends Cubit<ProfileState> {
  ProfileCubit(this._profileApi) : super(ProfileInitialState());

  final ProfileApi _profileApi;

  // Get profile from API
  Future<void> getProfile() async {
    emit(ProfileLoadingState());

    final Either<String, ProfileModel> res = await _profileApi.getProfile();

    res.fold(
      (left) {
        emit(ProfileErrorState(left));
      },
      (right) {
        emit(ProfileSuccessState(right));
      },
    );
  }

  // Refresh profile (for pull-to-refresh)
  Future<void> refreshProfile() async {
    final Either<String, ProfileModel> res = await _profileApi.getProfile();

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
