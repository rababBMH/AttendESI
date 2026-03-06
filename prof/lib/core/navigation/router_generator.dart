import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:prof/core/navigation/app_routes.dart';
import 'package:prof/core/utils/service_locator.dart';
import 'package:prof/features/auth/login/cubit/auth_cubit.dart';
import 'package:prof/features/auth/otp/cubit/otp_cubit.dart';
import 'package:prof/features/auth/otp/forget_password.dart';
import 'package:prof/features/auth/login/login.dart';
import 'package:prof/features/auth/otp/otp_code.dart';
import 'package:prof/features/auth/otp/reset_password.dart';
import 'package:prof/features/home/home.dart';
import 'package:prof/features/splashscreen/splashscreen.dart';

class RouterGenerator {
  static GoRouter routes = GoRouter(
    routes: [
      // GoRoute(
      // path: AppRoutes.login,
      // name: AppRoutes.login,
      //builder: (context, state) {
      //  return BlocProvider(
      //  create: (context) => sl<AuthCubit>(),
      //  child: const Login(),
      // );
      //  },
      // ),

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
        path: AppRoutes.home,
        name: AppRoutes.home,
        builder: (context, state) => Home(),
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
    ],
    initialLocation: AppRoutes.login,
  );
}
