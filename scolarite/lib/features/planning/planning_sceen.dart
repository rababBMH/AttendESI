import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:scolarite/core/assets/images.dart';
import 'package:scolarite/core/styling/app_styles.dart';
import 'package:scolarite/core/utils/snack_bar.dart';
import 'package:scolarite/core/widgets/spacing.dart';
import 'package:scolarite/features/planning/cubit/planning_cubit.dart';
import 'package:scolarite/features/planning/cubit/planning_state.dart';
import 'package:scolarite/features/planning/models/planning_models.dart';
import 'package:scolarite/features/planning/widget/planning_table.dart';

class PlanningScreen extends StatefulWidget {
  const PlanningScreen({super.key});

  @override
  State<PlanningScreen> createState() => _PlanningScreenState();
}

class _PlanningScreenState extends State<PlanningScreen> {
  String selectedNiveau = "1CS";
  String selectedType = "Emploi du Temps";

  final List<String> niveaux = ["1CS", "2CS", "3CS"];
  final List<String> types = ["Emploi du Temps", "Examens"];

  NormalPlanning? planningNormal;

  @override
  void initState() {
    super.initState();
    context.read<PlanningCubit>().getPlanning(niveau: selectedNiveau);
  }

  Widget _buildDropdown({
    required String title,
    required String value,
    required List<String> items,
    required double width,
    Function(String?)? onChanged,
  }) {
    return Column(
      children: [
        Text(title, style: AppStyles.grey67Bold),
        HeightSpace(8),
        Container(
          width: width,
          height: 55.h,
          padding: EdgeInsets.symmetric(horizontal: 12.w),
          decoration: BoxDecoration(
            color: onChanged != null
                ? const Color(0xffF0F6FC)
                : Colors.grey.shade300,
            borderRadius: BorderRadius.circular(12.r),
          ),
          child: DropdownButtonFormField<String>(
            value: value,
            onChanged: onChanged,
            isExpanded: true,
            icon: const Icon(Icons.keyboard_arrow_down),
            decoration: const InputDecoration(border: InputBorder.none),
            items: items
                .map(
                  (e) => DropdownMenuItem(
                    value: e,
                    child: Center(child: Text(e, style: AppStyles.grey82Bold)),
                  ),
                )
                .toList(),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          Positioned.fill(child: Image.asset(Images.group, fit: BoxFit.fill)),
          Padding(
            padding: EdgeInsets.only(top: 26.h, right: 50.w, left: 50.w),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text("Planning", style: AppStyles.blueBBw800),
                HeightSpace(10),
                Row(
                  children: [
                    _buildDropdown(
                      title: "Niveau",
                      value: selectedNiveau,
                      items: niveaux,
                      width: 160.w,
                      onChanged: (val) {
                        setState(() => selectedNiveau = val!);
                        context.read<PlanningCubit>().getPlanning(
                          niveau: selectedNiveau,
                        );
                      },
                    ),
                    WidthSpace(30),
                    _buildDropdown(
                      title: "Type de Planning",
                      value: selectedType,
                      items: types,
                      width: 230.w,
                      onChanged: (val) {
                        setState(() => selectedType = val!);
                      },
                    ),
                  ],
                ),
                HeightSpace(30),
                Expanded(
                  child: BlocConsumer<PlanningCubit, PlanningState>(
                    listener: (context, state) {
                      if (state is PlanningError) {
                        ShowSnackBar.showAnimatedSnackDialog(
                          context: context,
                          message: state.message,
                          type: AnimatedSnackBarType.error,
                        );
                      }
                    },
                    builder: (context, state) {
                      if (state is PlanningLoading) {
                        return const Center(
                          child: CircularProgressIndicator(
                            color: Color(0xff6095E8),
                          ),
                        );
                      }

                      if (state is PlanningSuccess) {
                        planningNormal = state.planning;
                        return SingleChildScrollView(
                          child: Container(
                            decoration: BoxDecoration(
                              border: Border.all(color: Color(0xff123A7A)),
                              borderRadius: BorderRadius.circular(26.r),
                              color: Color(0xFFA9C5E1),
                            ),
                            child: Column(
                              children: [
                                Padding(
                                  padding: EdgeInsets.only(
                                    left: 50.w,
                                    top: 30.h,
                                  ),
                                  child: Align(
                                    alignment: Alignment
                                        .centerLeft, // <-- force align à gauche
                                    child: Text(
                                      selectedType == "Emploi du Temps"
                                          ? "Emploi du Temps - $selectedNiveau"
                                          : "Examens - $selectedNiveau",
                                      style: AppStyles.blueDBw800.copyWith(
                                        color: Color(0xff213656),
                                      ),
                                    ),
                                  ),
                                ),
                                Divider(color: Color(0xff123A7A)),
                                Padding(
                                  padding: EdgeInsets.all(20.w),
                                  child:
                                      (planningNormal != null &&
                                          planningNormal!
                                                  .emploiDuTemps
                                                  ?.niveaux?[selectedNiveau]
                                                  ?.specialites !=
                                              null &&
                                          planningNormal!
                                              .emploiDuTemps!
                                              .niveaux![selectedNiveau]!
                                              .specialites!
                                              .isNotEmpty)
                                      ? PlanningTable(
                                          planning: planningNormal!,
                                          niveau: selectedNiveau,
                                        )
                                      : SizedBox(
                                          height: 580.h,
                                          child: Center(
                                            child: Text(
                                              "Aucune donnée disponible",
                                              style: AppStyles.grey67Bold,
                                            ),
                                          ),
                                        ), // Rien n’est affiché si pas de seances
                                ),
                              ],
                            ),
                          ),
                        );
                      }

                      return const SizedBox();
                    },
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
