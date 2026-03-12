import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:etudiant/core/navigation/app_routes.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/utils/snack_bar.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/core/utils/shimmer_box.dart';
import 'package:etudiant/features/home/cubit/profile_cubit.dart';
import 'package:etudiant/features/home/cubit/profile_state.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:go_router/go_router.dart';
import 'package:material_design_icons_flutter/material_design_icons_flutter.dart';

class HeaderCard extends StatefulWidget {
  const HeaderCard({super.key});

  @override
  State<HeaderCard> createState() => _HeaderCardState();
}

class _HeaderCardState extends State<HeaderCard> {
   @override
  void initState() {
    super.initState();
    context.read<ProfileCubit>().refreshProfile();
  }

  @override
  Widget build(BuildContext context) {
    return BlocConsumer<ProfileCubit, ProfileState>(
      listener: (context, state) {
        if (state is ProfileErrorState) {
          ShowSnackBar.showAnimatedSnackDialog(
            context: context,
            message: state.error,
            type: AnimatedSnackBarType.error,
          );
        }
      },
      builder: (context, state) {
        String? userName;
        String? userPrenom;
        String? userGroup;
        String? photoUrl;
        bool isLoading = state is ProfileLoadingState;

        if (state is ProfileSuccessState) {
          userName = state.profile.nom;
          userPrenom = state.profile.prenom;
          userGroup = state.profile.groupe.toString().padLeft(2, '0');

          photoUrl = state.profile.photoUrl;
        }

        if (isLoading) {
          return const ShimmerHeaderCard();
        }

        return Column(
          children: [
            Row(
              children: [
                /// Avatar
                GestureDetector(
                  onTap: () {
                    context.pushNamed(AppRoutes.profileScreen);
                  },
                  child: CircleAvatar(
                    radius: 35.sp,
                    backgroundColor: AppColors.greyColor,
                    backgroundImage: photoUrl != null && photoUrl.isNotEmpty
                        ? NetworkImage(photoUrl)
                        : null,
                    child: photoUrl == null || photoUrl.isEmpty
                        ? Icon(
                            Icons.person,
                            size: 40.sp,
                            color: AppColors.blueColorA,
                          )
                        : null,
                  ),
                ),
                WidthSpace(10),

                /// Name + Group
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        "${userName ?? ''} ${userPrenom ?? ''}".trim(),
                        style: AppStyles.blueA20w700.copyWith(fontSize: 16.sp),
                      ),
                      Text(
                        "Groupe: ${userGroup ?? ''}",
                        style: AppStyles.grey14w600,
                      ),
                    ],
                  ),
                ),

                /// Notification
                IconButton(
                  icon: Icon(
                    MdiIcons.bellOutline,
                    size: 30.sp,
                    color: const Color(0xff213656),
                  ),
                  onPressed: () {
                    context.pushNamed(AppRoutes.notification);
                  },
                  color: AppColors.blueColorA,
                ),
              ],
            ),
          ],
        );
      },
    );
  }
}
