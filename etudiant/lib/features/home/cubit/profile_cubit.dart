import 'package:dartz/dartz.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:etudiant/features/home/cubit/profile_state.dart';
import 'package:etudiant/features/home/models/profile_model.dart';
import 'package:etudiant/features/home/repo/profile_api.dart';

class ProfileCubit extends Cubit<ProfileState> {
  ProfileCubit(this._profileApi) : super(ProfileInitialState());

  final ProfileApi _profileApi;
  ProfileModel? _cachedProfile; // Memory cache - fetch once

  // Get profile: use memory cache if available, else API and cache
  Future<void> getProfile() async {
    if (_cachedProfile != null) {
      // Return from memory (no API call)
      emit(ProfileSuccessState(_cachedProfile!));
      return;
    }

    emit(ProfileLoadingState());

    final Either<String, ProfileModel> res = await _profileApi.getProfile();

    res.fold(
      (left) {
        emit(ProfileErrorState(left));
      },
      (right) {
        _cachedProfile = right; // Cache in memory
        emit(ProfileSuccessState(right));
      },
    );
  }

  // Refresh profile: force API call, update cache
  Future<void> refreshProfile() async {
    emit(ProfileLoadingState());

    final Either<String, ProfileModel> res = await _profileApi.getProfile();

    res.fold(
      (left) {
        emit(ProfileErrorState(left));
      },
      (right) {
        _cachedProfile = right; // Update cache
        emit(ProfileSuccessState(right));
      },
    );
  }

  // Clear cache (e.g., on logout)
  void clearCache() {
    _cachedProfile = null;
    emit(ProfileInitialState());
  }
}
