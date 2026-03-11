# TODO - Corrections

## Status: IN PROGRESS

### Steps:
- [ ] 1. Rename secire_storage.dart to secure_storage.dart (using terminal)
- [ ] 2. Update imports in all 7 files that reference secire_storage
- [ ] 3. Remove duplicate AuthCubit registration in service_locator.dart
- [ ] 4. Remove duplicate OtpCubit registration in service_locator.dart

### Files to update:
- etudiant/lib/core/utils/secire_storage.dart → rename to secure_storage.dart
- etudiant/lib/core/utils/service_locator.dart
- etudiant/lib/core/networking/dio_helper.dart
- etudiant/lib/features/auth/login/repo/auth_api.dart
- etudiant/lib/features/auth/otp/repo/otp_api.dart
- etudiant/lib/features/settings/repo/change_password_api.dart
- etudiant/lib/features/settings/repo/contact_admin_api.dart
- etudiant/lib/features/splashscreen/splashscreen.dart

