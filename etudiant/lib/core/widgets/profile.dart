import 'package:etudiant/core/assets/images.dart';
import 'package:etudiant/core/styling/app_colors.dart';
import 'package:flutter/material.dart';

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
    // ne image réseau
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

    // Image par défaut
    return CircleAvatar(
      radius: widget.width / 2,
      backgroundColor: AppColors.greyColor,
      child: ClipOval(
        child: Image.asset(
          Images.profile,
          width: widget.width * 0.8,
          height: widget.height * 0.8,
          fit: BoxFit.contain,
        ),
      ),
    );
  }
}
