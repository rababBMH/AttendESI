import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/utils/snack_bar.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/historique_notification/cubit/notif_cubit.dart';
import 'package:scolarite/features/historique_notification/cubit/notif_state.dart';
import 'package:scolarite/features/historique_notification/models/notif_models.dart';

class NotificationModel {
  final String name;
  final String message;

  NotificationModel({required this.name, required this.message});
}

class NotificationCard extends StatelessWidget {
  final NotificationModel data;
  final VoidCallback onTap;

  const NotificationCard({super.key, required this.data, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 700.w,
      height: 270.h,
      margin: EdgeInsets.only(bottom: 20.h),
      padding: EdgeInsets.all(20.h),
      decoration: BoxDecoration(
        color: const Color(0xFFE6F2FF),
        borderRadius: BorderRadius.circular(15.r),
        border: Border.all(color: Color(0xff0969BB)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            data.name,
            style: GoogleFonts.poppins(
              fontSize: 16.sp,
              fontWeight: FontWeight.w700,
              color: Color(0xff3A3A3A),
            ),
          ),
          HeightSpace(20),
          Container(
            width: 660.w,
            height: 100.h,
            padding: EdgeInsets.all(12.h),
            decoration: BoxDecoration(
              color: Color(0xffFAFCFE),
              borderRadius: BorderRadius.circular(24.r),
              border: Border.all(color: Color(0xff0969BB), width: 0.5.w),
            ),
            child: Text(
              data.message,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ),
          HeightSpace(20),
          Align(
            alignment: Alignment.centerRight,
            child: InkWell(
              onTap: onTap,
              borderRadius: BorderRadius.circular(12.r),
              child: Container(
                width: 140.w,
                height: 50.h,
                decoration: BoxDecoration(
                  color: Color(0xffFAFCFE),
                  borderRadius: BorderRadius.circular(15.r),
                  border: Border.all(color: Color(0xff0969BB)),
                ),
                child: Center(
                  child: Text(
                    "Voir details",
                    style: GoogleFonts.poppins(
                      color: Color(0xff0969BB),
                      fontSize: 13.sp,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class NotificationDetails extends StatelessWidget {
  final NotificationModel data;
  final VoidCallback onBack;

  const NotificationDetails({
    super.key,
    required this.data,
    required this.onBack,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: const Color(0xFFE6F2FF),
        borderRadius: BorderRadius.circular(15.r),
        border: Border.all(color: Color(0xff0969BB)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            data.name,
            style: GoogleFonts.poppins(
              fontSize: 16.sp,
              fontWeight: FontWeight.w700,
              color: Color(0xff3A3A3A),
            ),
          ),
          HeightSpace(16),

          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Color(0xffFAFCFE),
              borderRadius: BorderRadius.circular(24.r),
              border: Border.all(color: Color(0xff0969BB), width: 0.5.w),
            ),
            child: Text(data.message, style: TextStyle(fontSize: 15.sp)),
          ),

          HeightSpace(50),

          Row(
            mainAxisAlignment: MainAxisAlignment.end,
            children: [
              WidthSpace(10),
              TextButton(
                onPressed: onBack,
                style: TextButton.styleFrom(),
                child: Text(
                  "Retour",
                  style: TextStyle(color: Color(0xff6095E8)),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class HistoriqueNotificationScreen extends StatefulWidget {
  const HistoriqueNotificationScreen({super.key});

  @override
  State<HistoriqueNotificationScreen> createState() =>
      _HistoriqueNotificationScreenState();
}

class _HistoriqueNotificationScreenState
    extends State<HistoriqueNotificationScreen> {
  List<NotificationModel> mapNotifications(List<Message> messages) {
    return messages.map((msg) {
      return NotificationModel(
        name: "${msg.nom ?? ''} ${msg.prenom ?? ''}",
        message: msg.description ?? '',
      );
    }).toList();
  }

  NotificationModel? selectedNotification;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: Image.asset(Images.group, fit: BoxFit.fill)),
          Padding(
            padding: EdgeInsets.symmetric(horizontal: 30.w, vertical: 26.h),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  "Historique de Notifications",
                  style: AppStyles.blueBBw800,
                ),

                HeightSpace(100),
                Center(
                  child: SizedBox(
                    width: 700.w,
                    height: 800.h,
                    child: BlocConsumer<NotifCubit, NotifState>(
                      listener: (context, state) {
                        if (state is NotifErrorState) {
                          ShowSnackBar.showAnimatedSnackDialog(
                            context: context,
                            message: state.error,
                            type: AnimatedSnackBarType.error,
                          );
                        }
                      },
                      builder: (context, state) {
                        if (state is NotifLoadingState) {
                          return const Center(
                            child: CircularProgressIndicator(
                              color: Color(0xff6095E8),
                            ),
                          );
                        }

                        if (state is NotifErrorState) {
                          return SizedBox(width: double.infinity);
                        }

                        if (state is NotifSuccessState) {
                          final notifications = mapNotifications(
                            state.notif.messages ?? [],
                          );

                          if (notifications.isEmpty) {
                            return const Center(
                              child: Text("Aucune notification"),
                            );
                          }

                          return selectedNotification == null
                              ? ListView.builder(
                                  itemCount: notifications.length,
                                  itemBuilder: (context, index) {
                                    return NotificationCard(
                                      data: notifications[index],
                                      onTap: () {
                                        setState(() {
                                          selectedNotification =
                                              notifications[index];
                                        });
                                      },
                                    );
                                  },
                                )
                              : NotificationDetails(
                                  data: selectedNotification!,
                                  onBack: () {
                                    setState(() {
                                      selectedNotification = null;
                                    });
                                  },
                                );
                        }

                        return const SizedBox();
                      },
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
