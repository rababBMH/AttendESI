import 'package:admin/core/navigation/app_routes.dart';
import 'package:admin/features/auth/forget_password.dart';
import 'package:admin/features/auth/login.dart';
import 'package:admin/features/auth/otp_code.dart';
import 'package:admin/features/auth/reset_password.dart';
import 'package:go_router/go_router.dart';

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
        builder: (context, state) => Login(),
      ),
      // GoRoute(
      // path: AppRoutes.forgetpassword,
      //name: AppRoutes.forgetpassword,
      // builder: (context, state) => ForgetPassword(),
      //),
      /*  GoRoute(
        path: AppRoutes.otpcode,
        name: AppRoutes.otpcode,
        builder: (context, state) => const OtpCode(),
      ),
      GoRoute(
        path: AppRoutes.resetpassword,
        name: AppRoutes.resetpassword,
        builder: (context, state) => const ResetPassword(),
      ),*/
    ],
    initialLocation: AppRoutes.login,
  );
}
