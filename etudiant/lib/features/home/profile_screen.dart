import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/core/utils/snack_bar.dart';
import 'package:etudiant/core/utils/shimmer_box.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/home/widgets/info_card.dart';
import 'package:etudiant/features/home/cubit/profile_cubit.dart';
import 'package:etudiant/features/home/cubit/profile_state.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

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
        bool isLoading = state is ProfileLoadingState;
        String? userName;
        String? userPrenom;
        String? birthDate;
        String? birthPlace;
        String? situation;
        int? groupe;
        String? photoUrl;
        Specialite? specialite;

        if (state is ProfileSuccessState) {
          userName = state.profile.nom;
          userPrenom = state.profile.prenom;
          birthDate = state.profile.formattedDate;
          birthPlace = state.profile.willaya_naiss;
          situation = state.profile.displaySituation;
          groupe = state.profile.groupe;
          photoUrl = state.profile.photoUrl;
          specialite = parseSpecialite(state.profile.specialite);
        }

        if (isLoading) {
          return Scaffold(
            appBar: AppBar(
              leading: BackButton(color: AppColors.blueColorA),
              title: Text("Profile", style: AppStyles.blueA20w700),
              backgroundColor: AppColors.greyColor,
              elevation: 0,
              toolbarHeight: 80.h,
            ),
            body: const SafeArea(child: ShimmerProfileCard()),
          );
        }

        return Scaffold(
          appBar: AppBar(
            leading: BackButton(color: AppColors.blueColorA),
            title: Text("Profile", style: AppStyles.blueA20w700),
            backgroundColor: AppColors.greyColor,
            elevation: 0,
            toolbarHeight: 80.h,
          ),
          body: SafeArea(
            child: _buildProfileContent(
              userName,
              userPrenom,
              birthDate,
              birthPlace,
              situation,
              groupe,
              specialite,
              photoUrl,
            ),
          ),
        );
      },
    );
  }

  Widget _buildProfileContent(
    String? nom,
    String? prenom,
    String? birthDate,
    String? birthPlace,
    String? situation,
    int? groupe,
    Specialite? specialite,
    String? photoUrl,
  ) {
    return Padding(
      padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 12.h),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.start,
        children: [
          /// Avatar
          HeightSpace(20),
          Center(
            child: ProfileAvatar(
              width: 120.sp,
              height: 120.sp,
              imageUrl: photoUrl,
            ),
          ),
          HeightSpace(20),

          /// Name
          Text(
            "$nom $prenom",
            style: AppStyles.blueA20w700.copyWith(fontSize: 21.sp),
          ),
          HeightSpace(40),
          InfoCard(
            title:
                "Ecole superieur en Informatique 08 mai 1945 \n -SIDI BEL ABBES-",
            textAlign: TextAlign.center,
          ),
          HeightSpace(5),
          InfoCard(
            title: "Date de naissance",
            subtitle: birthDate,
            subtitleIcon: Icons.calendar_month_outlined,
          ),
          HeightSpace(5),
          InfoCard(
            title: "Place de naissance",
            subtitle: birthPlace,
            subtitleIcon: Icons.location_on_outlined,
          ),
          HeightSpace(10),
          LevelSection(
            situation: situation,
            groupe: groupe,
            specialite: specialite,
          ),
        ],
      ),
    );
  }
}

enum Specialite { isi, siw, iasd, cyb }

Specialite? parseSpecialite(String? specialite) {
  if (specialite == null) return null;
  switch (specialite.toUpperCase()) {
    case 'ISI':
      return Specialite.isi;
    case 'SIW':
      return Specialite.siw;
    case 'IASD':
      return Specialite.iasd;
    case 'CYB':
      return Specialite.cyb;
    default:
      return null;
  }
}

extension SpecialiteName on Specialite {
  String get label {
    switch (this) {
      case Specialite.isi:
        return "ISI";
      case Specialite.siw:
        return "SIW";
      case Specialite.iasd:
        return "IASD";
      case Specialite.cyb:
        return "CYB";
    }
  }
}

class LevelSection extends StatelessWidget {
  final String? situation;
  final int? groupe;
  final Specialite? specialite;

  const LevelSection({super.key, this.situation, this.groupe, this.specialite});

  @override
  Widget build(BuildContext context) {
    // Use empty string as fallback to avoid null issues
    final situationValue = situation ?? "";
    final groupeValue = groupe ?? 1;

    bool showSpecialite =
        (situationValue.contains('3CSI') ||
            situationValue.contains('1CSI') ||
            situationValue.contains('2CSI')) &&
        specialite != null;

    return Container(
      width: 390.w,
      decoration: BoxDecoration(
        color: AppColors.lightGreyColor,
        borderRadius: BorderRadius.circular(16.r),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Niveau: ", style: AppStyles.blue14w700),
                Text(situationValue, style: AppStyles.grey14w700),
              ],
            ),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Groupe: ", style: AppStyles.blue14w700),
                Text(
                  groupeValue.toString().padLeft(2, '0'),
                  style: AppStyles.grey14w700,
                ),
              ],
            ),
            if (showSpecialite)
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text("Spécialité: ", style: AppStyles.blue14w700),
                  Text(specialite!.label, style: AppStyles.grey14w700),
                ],
              ),
          ],
        ),
      ),
    );
  }
}

class ProfileAvatar extends StatefulWidget {
  final String? imageUrl;
  final double width;
  final double height;

  const ProfileAvatar({
    super.key,
    this.imageUrl,
    required this.width,
    required this.height,
  });

  @override
  State<ProfileAvatar> createState() => _ProfileAvatarState();
}

class _ProfileAvatarState extends State<ProfileAvatar> {
  bool hasError = false;

  @override
  Widget build(BuildContext context) {
    // Show network image
    if (widget.imageUrl != null && widget.imageUrl!.isNotEmpty && !hasError) {
      return CircleAvatar(
        radius: widget.width / 2,
        backgroundColor: AppColors.greyColor,
        backgroundImage: NetworkImage(widget.imageUrl!),
        onBackgroundImageError: (exception, stackTrace) {
          setState(() {
            hasError = true;
          });
        },
      );
    }

    // Show default image
    return CircleAvatar(
      radius: widget.width / 2,
      backgroundColor: AppColors.greyColor,
      child: Icon(
        Icons.person,
        size: widget.width * 0.6,
        color: AppColors.blueColorA,
      ),
    );
  }
}
