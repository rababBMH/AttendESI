import 'package:etudiant/core/styling/app_colors.dart';
import 'package:etudiant/core/styling/app_styles.dart';
import 'package:etudiant/features/profile/widget/profile.dart';
import 'package:etudiant/core/widgets/spacing.dart';
import 'package:etudiant/features/profile/widget/info_card.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';

class ProfileScreen extends StatefulWidget {
  final String userName;
  final String userPrenom;
  final String birthDate;
  final String birthPlace;
  final int niveau;
  final int groupe;
  final Specialite? specialite;

  const ProfileScreen({
    super.key,
    required this.userName,
    required this.userPrenom,
    required this.birthDate,
    required this.birthPlace,
    required this.niveau,
    required this.groupe,
    this.specialite,
  });

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: BackButton(color: AppColors.blueColorA),
        title: Text("Profile", style: AppStyles.blueA20w700),
        backgroundColor: AppColors.greyColor,
        elevation: 0,
        toolbarHeight: 80.h,
      ),
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.symmetric(horizontal: 12.w, vertical: 12.h),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.start,
            children: [
              /// Avatar
              HeightSpace(20),
              Center(
                child: ProfileAvatar(width: 120.sp, height: 120.sp),
              ),
              HeightSpace(20),
              /// Name
              Text(
                "${widget.userName} ${widget.userPrenom}",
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
                subtitle: widget.birthDate,
                subtitleIcon: Icons.calendar_month_outlined,
              ),
              HeightSpace(5),
              InfoCard(
                title: "Place de naissance",
                subtitle: widget.birthPlace,
                subtitleIcon: Icons.location_on_outlined,
              ),
              HeightSpace(10),
              LevelSection(
                niveau: widget.niveau,
                groupe: widget.groupe,
                specialite: widget.specialite,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

enum Specialite { isi, siw, iasd, cyb }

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
  final int niveau;
  final int groupe;
  final Specialite? specialite;

  const LevelSection({
    super.key,
    required this.niveau,
    required this.groupe,
    this.specialite,
  });

  @override
  Widget build(BuildContext context) {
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
                Text("$niveauème", style: AppStyles.grey14w700),
              ],
            ),

            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Groupe: ", style: AppStyles.blue14w700),
                Text(
                  groupe.toString().padLeft(2, '0'),
                  style: AppStyles.grey14w700,
                ),
              ],
            ),

            if (niveau >= 4 && specialite != null)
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
