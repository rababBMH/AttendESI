import 'package:admin/core/styling/app_colors.dart';
import 'package:admin/core/styling/app_styles.dart';
import 'package:admin/core/utils/snack_bar.dart';
import 'package:admin/core/widgets/Bottons.dart';
import 'package:admin/core/widgets/spacing.dart';
import 'package:admin/features/gestion_comptes/etudiant/cubit/update_etudiant_state.dart';
import 'package:admin/features/gestion_comptes/prof/cubit/cubit/liste_prof_cubit.dart';
import 'package:admin/features/gestion_comptes/prof/cubit/cubit/update_prof_cubit.dart';
import 'package:admin/features/gestion_comptes/prof/cubit/cubit/update_prof_state.dart';
import 'package:admin/features/gestion_comptes/prof/models/prof_model.dart';

import 'package:animated_snack_bar/animated_snack_bar.dart';
import 'package:flutter/material.dart';
import 'package:flutter_screenutil/flutter_screenutil.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class ModifierProfDialog extends StatefulWidget {
  final ProfModel model;
  const ModifierProfDialog({super.key, required this.model});

  @override
  State<ModifierProfDialog> createState() => _ModifierProfDialogState();
}

class _ModifierProfDialogState extends State<ModifierProfDialog> {
  final _formKey = GlobalKey<FormState>();

  // ── Controllers ───────────────────────────────────────────────────────────
  late final TextEditingController _nomCtrl;
  late final TextEditingController _prenomCtrl;
  late final TextEditingController _emailCtrl;
  late final TextEditingController _dateCtrl;
  late final TextEditingController _wilayaCtrl;
  late final TextEditingController _descriptionCtrl;
  late final TextEditingController _modulesCtrl;

  @override
  void initState() {
    super.initState();
    _nomCtrl = TextEditingController(text: widget.model.nom);
    _prenomCtrl = TextEditingController(text: widget.model.prenom);
    _emailCtrl = TextEditingController(text: widget.model.email);
    _wilayaCtrl = TextEditingController(text: widget.model.willayaNaiss);
    _descriptionCtrl = TextEditingController(text: widget.model.description);

    // Date: DateTime or String → "YYYY-MM-DD"
    final raw = widget.model.dateNaissance;
    _dateCtrl = TextEditingController(
      text: raw != null
          ? (raw is DateTime
                ? raw.toIso8601String().split('T')[0]
                : raw.toString().split('T')[0].split(' ')[0])
          : '',
    );

    // Modules: List<String> → "mod1, mod2"
    _modulesCtrl = TextEditingController(text: widget.model.modules);
  }

  @override
  void dispose() {
    _nomCtrl.dispose();
    _prenomCtrl.dispose();
    _emailCtrl.dispose();
    _dateCtrl.dispose();
    _wilayaCtrl.dispose();
    _descriptionCtrl.dispose();
    _modulesCtrl.dispose();
    super.dispose();
  }

  // ── Date picker ───────────────────────────────────────────────────────────
  Future<void> _pickDate() async {
    final initial = DateTime.tryParse(_dateCtrl.text) ?? DateTime(2000);
    final picked = await showDatePicker(
      context: context,
      initialDate: initial,
      firstDate: DateTime(1950),
      lastDate: DateTime.now(),
    );
    if (picked != null) {
      final dd = picked.day.toString().padLeft(2, '0');
      final mm = picked.month.toString().padLeft(2, '0');
      final yyyy = picked.year.toString();
      _dateCtrl.text = '$yyyy-$mm-$dd';
    }
  }

  // ── Build ─────────────────────────────────────────────────────────────────
  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      backgroundColor: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20.r)),
      title: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            "Modification Enseignant",
            style: AppStyles.black18w500.copyWith(
              fontSize: 20.sp,
              fontWeight: FontWeight.bold,
              color: const Color(0xFF333333),
            ),
          ),
          IconButton(
            onPressed: () => Navigator.pop(context),
            icon: const Icon(Icons.close, color: Colors.black),
          ),
        ],
      ),
      content: SizedBox(
        width: 550.w,
        child: Form(
          key: _formKey,
          child: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Row 1: Nom / Prénom
                Row(
                  children: [
                    Expanded(child: _buildField("Nom", _nomCtrl)),
                    WidthSpace(20),
                    Expanded(child: _buildField("Prénom", _prenomCtrl)),
                  ],
                ),
                HeightSpace(18),

                // Row 2: Email / Date de naissance
                Row(
                  children: [
                    Expanded(child: _buildField("Email", _emailCtrl)),
                    WidthSpace(20),
                    Expanded(
                      child: _buildField(
                        "Date de naissance",
                        _dateCtrl,
                        isDate: true,
                        onTap: _pickDate,
                      ),
                    ),
                  ],
                ),
                HeightSpace(18),

                // Row 3: Wilaya / Description
                Row(
                  children: [
                    Expanded(
                      child: _buildField("Wilaya de naissance", _wilayaCtrl),
                    ),
                    WidthSpace(20),
                    Expanded(
                      child: _buildField("Description", _descriptionCtrl),
                    ),
                  ],
                ),
                HeightSpace(18),

                // Modules (full width)
                _buildField("Modules (séparés par des virgules)", _modulesCtrl),
                HeightSpace(20),

                // Checkbox: maladie chronique
              ],
            ),
          ),
        ),
      ),
      actionsPadding: EdgeInsets.only(bottom: 20.h),
      actions: [
        Center(
          child: BlocConsumer<UpdateProfCubit, ProfupdateState>(
            listener: (context, state) {
              if (state is ProfUpdateSuccess) {
                Navigator.pop(context);
                context.read<ProfCubit>().loadProfs();
                ShowSnackBar.showAnimatedSnackDialog(
                  context: context,
                  message: state.message,
                  type: AnimatedSnackBarType.success,
                );
              }
              if (state is ProfupdateError) {
                ShowSnackBar.showAnimatedSnackDialog(
                  context: context,
                  message: state.message,
                  type: AnimatedSnackBarType.error,
                );
              }
            },
            builder: (context, state) {
              return Bottons(
                onPress: () {
                  if (_formKey.currentState!.validate()) {
                    // Parse modules string back to list
                    final modulesList = _modulesCtrl.text
                        .trim()
                        .split(',')
                        .map((s) => s.trim())
                        .where((s) => s.isNotEmpty)
                        .toList();

                    final data = {
                      "nom": _nomCtrl.text.trim(),
                      "prenom": _prenomCtrl.text.trim(),
                      "email": _emailCtrl.text.trim(),
                      "dateNaissance": _dateCtrl.text.trim(),
                      "willayaNaiss": _wilayaCtrl.text.trim(),
                      "description": _descriptionCtrl.text.trim(),
                      "modules": modulesList,
                    };

                    context.read<UpdateProfCubit>().modifyProf(
                      widget.model.authId!,
                      data,
                    );
                  }
                },
                isloading: state is EtudintupdateLoading,
                title: "Enregistrer",
                style: AppStyles.white20w700.copyWith(fontSize: 15.sp),
              );
            },
          ),
        ),
      ],
    );
  }

  // ── Field builder ─────────────────────────────────────────────────────────
  Widget _buildField(
    String label,
    TextEditingController ctrl, {
    bool isDate = false,
    VoidCallback? onTap,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: AppStyles.black18w500.copyWith(
            fontSize: 13.sp,
            fontWeight: FontWeight.w600,
          ),
        ),
        HeightSpace(6),
        TextFormField(
          controller: ctrl,
          readOnly: isDate,
          onTap: isDate ? onTap : null,
          cursorColor: AppColors.blueColorE,
          validator: (value) {
            if (value == null || value.trim().isEmpty) {
              return 'Champ requis';
            }
            return null;
          },
          decoration: InputDecoration(
            isDense: true,
            suffixIcon: isDate
                ? Icon(Icons.calendar_today, size: 16.sp, color: Colors.grey)
                : null,
            contentPadding: EdgeInsets.symmetric(
              horizontal: 16.w,
              vertical: 14.h,
            ),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(30.r),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(30.r),
              borderSide: BorderSide(color: Colors.grey.shade300),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(20.r),
              borderSide: BorderSide(color: AppColors.blackColor, width: 1.w),
            ),
            errorBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(30.r),
              borderSide: const BorderSide(color: Colors.red),
            ),
          ),
        ),
      ],
    );
  }
}
