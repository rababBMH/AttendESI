import 'dart:convert';
import 'package:dartz/dartz.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:etudiant/features/profile/cubit/profile_state.dart';
import 'package:etudiant/features/profile/models/profile_model.dart';
import 'package:etudiant/features/profile/repo/profile_api.dart';
import 'package:etudiant/core/utils/secire_storage.dart';

class ProfileCubit extends Cubit<ProfileState> {
  ProfileCubit(this.profileApi) : super(ProfileInitialState());

  final ProfileApi profileApi;
  final SecureStorage _secureStorage = SecureStorage();

  // Get cached profile from secure storage (for direct access)
  Future<ProfileModel?> getCachedProfile() async {
    final cachedProfileJson = await _secureStorage.getProfile();
    if (cachedProfileJson != null) {
      try {
        return ProfileModel.fromJson(jsonDecode(cachedProfileJson));
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  // Get profile - first try cache, then API
  Future<void> getProfile() async {
    // First try to load from cache
    final cachedProfileJson = await _secureStorage.getProfile();
    if (cachedProfileJson != null) {
      try {
        final cachedProfile = ProfileModel.fromJson(
          jsonDecode(cachedProfileJson),
        );
        emit(ProfileSuccessState(cachedProfile));
        return;
      } catch (e) {
        // If error parsing cache, continue to fetch from API
      }
    }

    // If no cache, fetch from API
    emit(ProfileLoadingState());

    final Either<String, ProfileModel> res = await profileApi.getProfile();

    res.fold(
      (left) {
        emit(ProfileErrorState(left));
      },
      (right) {
        // Save to secure storage for future use
        _secureStorage.saveProfile(jsonEncode(right.toJson()));
        emit(ProfileSuccessState(right));
      },
    );
  }

  // Clear cached profile (for logout)
  Future<void> clearCachedProfile() async {
    await _secureStorage.deleteProfile();
  }
}
