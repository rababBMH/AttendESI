import 'package:etudiant/features/main_screen/main_screen.dart';
import 'package:etudiant/features/profile/profile_screen.dart';
import 'package:etudiant/features/settings/screens/change_password.dart';
import 'package:etudiant/features/settings/screens/contact_admin.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:etudiant/core/navigation/app_routes.dart';
import 'package:etudiant/core/utils/service_locator.dart';
import 'package:etudiant/features/auth/login/cubit/auth_cubit.dart';
import 'package:etudiant/features/auth/otp/cubit/otp_cubit.dart';
import 'package:etudiant/features/auth/otp/forget_password.dart';
import 'package:etudiant/features/auth/login/login.dart';
import 'package:etudiant/features/auth/otp/otp_code.dart';
import 'package:etudiant/features/auth/otp/reset_password.dart';
import 'package:etudiant/features/splashscreen/splashscreen.dart';

class RouterGenerator {
  static GoRouter routes = GoRouter(
    routes: [
      //if u want to add a transition affect to alll the pages u need to add this code in the main.dart
      //theme: ThemeData(
      // pageTransitionsTheme: const PageTransitionsTheme(
      //  builders: {
      //   TargetPlatform.android: GoTransitions.fadeUpwards,
      //  TargetPlatform.iOS: GoTransitions.cupertino,
      // TargetPlatform.macOS: GoTransitions.cupertino,
      //},
      // ),
      GoRoute(
        path: AppRoutes.login,
        name: AppRoutes.login,
        builder: (context, state) {
          return BlocProvider(
            create: (context) => sl<AuthCubit>(),
            child: const Login(),
          );
        },
      ),
      GoRoute(
        path: AppRoutes.forgetpassword,
        name: AppRoutes.forgetpassword,
        builder: (context, state) {
          return BlocProvider(
            create: (context) => sl<OtpCubit>(),
            child: const ForgetPassword(),
          );
        },
      ),

      GoRoute(
        path: AppRoutes.splashscreen,
        name: AppRoutes.splashscreen,
        builder: (context, state) => SplashScreen(),
      ),

      GoRoute(
        path: AppRoutes.otpcode,
        name: AppRoutes.otpcode,
        builder: (context, state) {
          final email = state.extra as String? ?? '';

          return BlocProvider(
            create: (context) => sl<OtpCubit>(),
            child: OtpCode(email: email),
          );
        },
      ),
      GoRoute(
        path: AppRoutes.resetpassword,
        name: AppRoutes.resetpassword,
        builder: (context, state) {
          final email = state.uri.queryParameters['email'] ?? '';
          final otp = state.uri.queryParameters['otp'] ?? '';
          return BlocProvider(
            create: (context) => sl<OtpCubit>(),
            child: ResetPassword(email: email, otp: otp),
          );
        },
      ),

      GoRoute(
        path: AppRoutes.mainScreen,
        name: AppRoutes.mainScreen,
        builder: (context, state) => MainScreen(),
      ),
      GoRoute(
        path: AppRoutes.profileScreen,
        name: AppRoutes.profileScreen,
        builder: (context, state) => ProfileScreen(
          userName: "Boumahdi",
          userPrenom: "Rabab",
          birthDate: "01-01-2000",
          birthPlace: "Relizane",
          niveau: 4,
          groupe: 2,
          specialite: Specialite.isi,
        ),
      ),
       GoRoute(
        path: AppRoutes.changePassword,
        name: AppRoutes.changePassword,
        builder: (context, state) => ChangePassword(),
      ),
       GoRoute(
        path: AppRoutes.contactAdmin,
        name: AppRoutes.contactAdmin,
        builder: (context, state) => ContactAdmin(),
      ),
    ],
 
    initialLocation: AppRoutes.splashscreen,
  );
}
