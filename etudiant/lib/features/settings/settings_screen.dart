import 'package:etudiant/core/assets/images.dart';
import 'package:etudiant/core/navigation/app_routes.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/utils/secure_storage.dart';
import 'package:etudiant/core/widgets/Bottons.dart';
import 'package:etudiant/core/widgets/outlined_bottom.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:etudiant/core/utils/service_locator.dart';
import 'package:etudiant/features/settings/cubit/logout_cubit.dart';
import 'package:etudiant/features/settings/cubit/logout_state.dart';
import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:etudiant/core/utils/snack_bar.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        centerTitle: true,
        title: Text("Paramètre", style: AppStyles.blueA20w700),
        backgroundColor: AppColors.greyColor,
        elevation: 0,
        toolbarHeight: 80.h,
        automaticallyImplyLeading: false,
      ),
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 12.h),
          child: Center(
            child: SingleChildScrollView(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.start,
                children: [
                  HeightSpace(20),
                  Image.asset(
                    Images.settingsPicture,
                    width: 300.w,
                    height: 240.h,
                  ),
                  HeightSpace(50),
                  Bottons(
                    title: "Changer le mot de passe",
                    textstyle: AppStyles.white15w700,
                    onPress: () {
                      context.pushNamed(AppRoutes.changePassword);
                    },
                  ),
                  HeightSpace(20),
                  Bottons(
                    title: "Contacter Admin",
                    textstyle: AppStyles.white15w700,
                    onPress: () {
                      context.pushNamed(AppRoutes.contactAdmin);
                    },
                  ),
                  HeightSpace(110),
                  BlocProvider(
                    create: (context) => sl<LogoutCubit>(),
                    child: BlocConsumer<LogoutCubit, LogoutState>(
                      listener: (context, state) {
                        if (state is LogoutSuccessState) {
                          ShowSnackBar.showAnimatedSnackDialog(
                            context: context,
                            message: state.message,
                            type: AnimatedSnackBarType.success,
                          );
                          sl<SecureStorage>().removeaccessToken();
                          sl<SecureStorage>().removerefreshToken();
                          context.pushReplacementNamed(AppRoutes.login);
                        } else if (state is LogoutErrorState) {
                          ShowSnackBar.showAnimatedSnackDialog(
                            context: context,
                            message: state.error,
                            type: AnimatedSnackBarType.error,
                          );
                        }
                      },
                      builder: (context, state) {
                        return myOutlinedBottom(
                          title: "Deconnexion",
                          isloading: state is LogoutLoadingState,
                          onPress: () {
                            if (state is! LogoutLoadingState) {
                              context.read<LogoutCubit>().logout();
                            }
                          },
                        );
                      },
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
