import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ProfesseurModel = runtime.Types.Result.DefaultSelection<Prisma.$ProfesseurPayload>;
export type AggregateProfesseur = {
    _count: ProfesseurCountAggregateOutputType | null;
    _avg: ProfesseurAvgAggregateOutputType | null;
    _sum: ProfesseurSumAggregateOutputType | null;
    _min: ProfesseurMinAggregateOutputType | null;
    _max: ProfesseurMaxAggregateOutputType | null;
};
export type ProfesseurAvgAggregateOutputType = {
    id_prof: number | null;
};
export type ProfesseurSumAggregateOutputType = {
    id_prof: number | null;
};
export type ProfesseurMinAggregateOutputType = {
    id_prof: number | null;
    nom: string | null;
    prenom: string | null;
    email: string | null;
    mot_de_passe: string | null;
};
export type ProfesseurMaxAggregateOutputType = {
    id_prof: number | null;
    nom: string | null;
    prenom: string | null;
    email: string | null;
    mot_de_passe: string | null;
};
export type ProfesseurCountAggregateOutputType = {
    id_prof: number;
    nom: number;
    prenom: number;
    email: number;
    mot_de_passe: number;
    _all: number;
};
export type ProfesseurAvgAggregateInputType = {
    id_prof?: true;
};
export type ProfesseurSumAggregateInputType = {
    id_prof?: true;
};
export type ProfesseurMinAggregateInputType = {
    id_prof?: true;
    nom?: true;
    prenom?: true;
    email?: true;
    mot_de_passe?: true;
};
export type ProfesseurMaxAggregateInputType = {
    id_prof?: true;
    nom?: true;
    prenom?: true;
    email?: true;
    mot_de_passe?: true;
};
export type ProfesseurCountAggregateInputType = {
    id_prof?: true;
    nom?: true;
    prenom?: true;
    email?: true;
    mot_de_passe?: true;
    _all?: true;
};
export type ProfesseurAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProfesseurWhereInput;
    orderBy?: Prisma.ProfesseurOrderByWithRelationInput | Prisma.ProfesseurOrderByWithRelationInput[];
    cursor?: Prisma.ProfesseurWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ProfesseurCountAggregateInputType;
    _avg?: ProfesseurAvgAggregateInputType;
    _sum?: ProfesseurSumAggregateInputType;
    _min?: ProfesseurMinAggregateInputType;
    _max?: ProfesseurMaxAggregateInputType;
};
export type GetProfesseurAggregateType<T extends ProfesseurAggregateArgs> = {
    [P in keyof T & keyof AggregateProfesseur]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateProfesseur[P]> : Prisma.GetScalarType<T[P], AggregateProfesseur[P]>;
};
export type ProfesseurGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProfesseurWhereInput;
    orderBy?: Prisma.ProfesseurOrderByWithAggregationInput | Prisma.ProfesseurOrderByWithAggregationInput[];
    by: Prisma.ProfesseurScalarFieldEnum[] | Prisma.ProfesseurScalarFieldEnum;
    having?: Prisma.ProfesseurScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ProfesseurCountAggregateInputType | true;
    _avg?: ProfesseurAvgAggregateInputType;
    _sum?: ProfesseurSumAggregateInputType;
    _min?: ProfesseurMinAggregateInputType;
    _max?: ProfesseurMaxAggregateInputType;
};
export type ProfesseurGroupByOutputType = {
    id_prof: number;
    nom: string;
    prenom: string;
    email: string;
    mot_de_passe: string;
    _count: ProfesseurCountAggregateOutputType | null;
    _avg: ProfesseurAvgAggregateOutputType | null;
    _sum: ProfesseurSumAggregateOutputType | null;
    _min: ProfesseurMinAggregateOutputType | null;
    _max: ProfesseurMaxAggregateOutputType | null;
};
type GetProfesseurGroupByPayload<T extends ProfesseurGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ProfesseurGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ProfesseurGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ProfesseurGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ProfesseurGroupByOutputType[P]>;
}>>;
export type ProfesseurWhereInput = {
    AND?: Prisma.ProfesseurWhereInput | Prisma.ProfesseurWhereInput[];
    OR?: Prisma.ProfesseurWhereInput[];
    NOT?: Prisma.ProfesseurWhereInput | Prisma.ProfesseurWhereInput[];
    id_prof?: Prisma.IntFilter<"Professeur"> | number;
    nom?: Prisma.StringFilter<"Professeur"> | string;
    prenom?: Prisma.StringFilter<"Professeur"> | string;
    email?: Prisma.StringFilter<"Professeur"> | string;
    mot_de_passe?: Prisma.StringFilter<"Professeur"> | string;
    matieres?: Prisma.MatiereListRelationFilter;
};
export type ProfesseurOrderByWithRelationInput = {
    id_prof?: Prisma.SortOrder;
    nom?: Prisma.SortOrder;
    prenom?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    mot_de_passe?: Prisma.SortOrder;
    matieres?: Prisma.MatiereOrderByRelationAggregateInput;
};
export type ProfesseurWhereUniqueInput = Prisma.AtLeast<{
    id_prof?: number;
    email?: string;
    AND?: Prisma.ProfesseurWhereInput | Prisma.ProfesseurWhereInput[];
    OR?: Prisma.ProfesseurWhereInput[];
    NOT?: Prisma.ProfesseurWhereInput | Prisma.ProfesseurWhereInput[];
    nom?: Prisma.StringFilter<"Professeur"> | string;
    prenom?: Prisma.StringFilter<"Professeur"> | string;
    mot_de_passe?: Prisma.StringFilter<"Professeur"> | string;
    matieres?: Prisma.MatiereListRelationFilter;
}, "id_prof" | "email">;
export type ProfesseurOrderByWithAggregationInput = {
    id_prof?: Prisma.SortOrder;
    nom?: Prisma.SortOrder;
    prenom?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    mot_de_passe?: Prisma.SortOrder;
    _count?: Prisma.ProfesseurCountOrderByAggregateInput;
    _avg?: Prisma.ProfesseurAvgOrderByAggregateInput;
    _max?: Prisma.ProfesseurMaxOrderByAggregateInput;
    _min?: Prisma.ProfesseurMinOrderByAggregateInput;
    _sum?: Prisma.ProfesseurSumOrderByAggregateInput;
};
export type ProfesseurScalarWhereWithAggregatesInput = {
    AND?: Prisma.ProfesseurScalarWhereWithAggregatesInput | Prisma.ProfesseurScalarWhereWithAggregatesInput[];
    OR?: Prisma.ProfesseurScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ProfesseurScalarWhereWithAggregatesInput | Prisma.ProfesseurScalarWhereWithAggregatesInput[];
    id_prof?: Prisma.IntWithAggregatesFilter<"Professeur"> | number;
    nom?: Prisma.StringWithAggregatesFilter<"Professeur"> | string;
    prenom?: Prisma.StringWithAggregatesFilter<"Professeur"> | string;
    email?: Prisma.StringWithAggregatesFilter<"Professeur"> | string;
    mot_de_passe?: Prisma.StringWithAggregatesFilter<"Professeur"> | string;
};
export type ProfesseurCreateInput = {
    nom: string;
    prenom: string;
    email: string;
    mot_de_passe: string;
    matieres?: Prisma.MatiereCreateNestedManyWithoutProfesseursInput;
};
export type ProfesseurUncheckedCreateInput = {
    id_prof?: number;
    nom: string;
    prenom: string;
    email: string;
    mot_de_passe: string;
    matieres?: Prisma.MatiereUncheckedCreateNestedManyWithoutProfesseursInput;
};
export type ProfesseurUpdateInput = {
    nom?: Prisma.StringFieldUpdateOperationsInput | string;
    prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    mot_de_passe?: Prisma.StringFieldUpdateOperationsInput | string;
    matieres?: Prisma.MatiereUpdateManyWithoutProfesseursNestedInput;
};
export type ProfesseurUncheckedUpdateInput = {
    id_prof?: Prisma.IntFieldUpdateOperationsInput | number;
    nom?: Prisma.StringFieldUpdateOperationsInput | string;
    prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    mot_de_passe?: Prisma.StringFieldUpdateOperationsInput | string;
    matieres?: Prisma.MatiereUncheckedUpdateManyWithoutProfesseursNestedInput;
};
export type ProfesseurCreateManyInput = {
    id_prof?: number;
    nom: string;
    prenom: string;
    email: string;
    mot_de_passe: string;
};
export type ProfesseurUpdateManyMutationInput = {
    nom?: Prisma.StringFieldUpdateOperationsInput | string;
    prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    mot_de_passe?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type ProfesseurUncheckedUpdateManyInput = {
    id_prof?: Prisma.IntFieldUpdateOperationsInput | number;
    nom?: Prisma.StringFieldUpdateOperationsInput | string;
    prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    mot_de_passe?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type ProfesseurCountOrderByAggregateInput = {
    id_prof?: Prisma.SortOrder;
    nom?: Prisma.SortOrder;
    prenom?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    mot_de_passe?: Prisma.SortOrder;
};
export type ProfesseurAvgOrderByAggregateInput = {
    id_prof?: Prisma.SortOrder;
};
export type ProfesseurMaxOrderByAggregateInput = {
    id_prof?: Prisma.SortOrder;
    nom?: Prisma.SortOrder;
    prenom?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    mot_de_passe?: Prisma.SortOrder;
};
export type ProfesseurMinOrderByAggregateInput = {
    id_prof?: Prisma.SortOrder;
    nom?: Prisma.SortOrder;
    prenom?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    mot_de_passe?: Prisma.SortOrder;
};
export type ProfesseurSumOrderByAggregateInput = {
    id_prof?: Prisma.SortOrder;
};
export type ProfesseurListRelationFilter = {
    every?: Prisma.ProfesseurWhereInput;
    some?: Prisma.ProfesseurWhereInput;
    none?: Prisma.ProfesseurWhereInput;
};
export type ProfesseurOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ProfesseurCreateNestedManyWithoutMatieresInput = {
    create?: Prisma.XOR<Prisma.ProfesseurCreateWithoutMatieresInput, Prisma.ProfesseurUncheckedCreateWithoutMatieresInput> | Prisma.ProfesseurCreateWithoutMatieresInput[] | Prisma.ProfesseurUncheckedCreateWithoutMatieresInput[];
    connectOrCreate?: Prisma.ProfesseurCreateOrConnectWithoutMatieresInput | Prisma.ProfesseurCreateOrConnectWithoutMatieresInput[];
    connect?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
};
export type ProfesseurUncheckedCreateNestedManyWithoutMatieresInput = {
    create?: Prisma.XOR<Prisma.ProfesseurCreateWithoutMatieresInput, Prisma.ProfesseurUncheckedCreateWithoutMatieresInput> | Prisma.ProfesseurCreateWithoutMatieresInput[] | Prisma.ProfesseurUncheckedCreateWithoutMatieresInput[];
    connectOrCreate?: Prisma.ProfesseurCreateOrConnectWithoutMatieresInput | Prisma.ProfesseurCreateOrConnectWithoutMatieresInput[];
    connect?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
};
export type ProfesseurUpdateManyWithoutMatieresNestedInput = {
    create?: Prisma.XOR<Prisma.ProfesseurCreateWithoutMatieresInput, Prisma.ProfesseurUncheckedCreateWithoutMatieresInput> | Prisma.ProfesseurCreateWithoutMatieresInput[] | Prisma.ProfesseurUncheckedCreateWithoutMatieresInput[];
    connectOrCreate?: Prisma.ProfesseurCreateOrConnectWithoutMatieresInput | Prisma.ProfesseurCreateOrConnectWithoutMatieresInput[];
    upsert?: Prisma.ProfesseurUpsertWithWhereUniqueWithoutMatieresInput | Prisma.ProfesseurUpsertWithWhereUniqueWithoutMatieresInput[];
    set?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
    disconnect?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
    delete?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
    connect?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
    update?: Prisma.ProfesseurUpdateWithWhereUniqueWithoutMatieresInput | Prisma.ProfesseurUpdateWithWhereUniqueWithoutMatieresInput[];
    updateMany?: Prisma.ProfesseurUpdateManyWithWhereWithoutMatieresInput | Prisma.ProfesseurUpdateManyWithWhereWithoutMatieresInput[];
    deleteMany?: Prisma.ProfesseurScalarWhereInput | Prisma.ProfesseurScalarWhereInput[];
};
export type ProfesseurUncheckedUpdateManyWithoutMatieresNestedInput = {
    create?: Prisma.XOR<Prisma.ProfesseurCreateWithoutMatieresInput, Prisma.ProfesseurUncheckedCreateWithoutMatieresInput> | Prisma.ProfesseurCreateWithoutMatieresInput[] | Prisma.ProfesseurUncheckedCreateWithoutMatieresInput[];
    connectOrCreate?: Prisma.ProfesseurCreateOrConnectWithoutMatieresInput | Prisma.ProfesseurCreateOrConnectWithoutMatieresInput[];
    upsert?: Prisma.ProfesseurUpsertWithWhereUniqueWithoutMatieresInput | Prisma.ProfesseurUpsertWithWhereUniqueWithoutMatieresInput[];
    set?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
    disconnect?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
    delete?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
    connect?: Prisma.ProfesseurWhereUniqueInput | Prisma.ProfesseurWhereUniqueInput[];
    update?: Prisma.ProfesseurUpdateWithWhereUniqueWithoutMatieresInput | Prisma.ProfesseurUpdateWithWhereUniqueWithoutMatieresInput[];
    updateMany?: Prisma.ProfesseurUpdateManyWithWhereWithoutMatieresInput | Prisma.ProfesseurUpdateManyWithWhereWithoutMatieresInput[];
    deleteMany?: Prisma.ProfesseurScalarWhereInput | Prisma.ProfesseurScalarWhereInput[];
};
export type ProfesseurCreateWithoutMatieresInput = {
    nom: string;
    prenom: string;
    email: string;
    mot_de_passe: string;
};
export type ProfesseurUncheckedCreateWithoutMatieresInput = {
    id_prof?: number;
    nom: string;
    prenom: string;
    email: string;
    mot_de_passe: string;
};
export type ProfesseurCreateOrConnectWithoutMatieresInput = {
    where: Prisma.ProfesseurWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProfesseurCreateWithoutMatieresInput, Prisma.ProfesseurUncheckedCreateWithoutMatieresInput>;
};
export type ProfesseurUpsertWithWhereUniqueWithoutMatieresInput = {
    where: Prisma.ProfesseurWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProfesseurUpdateWithoutMatieresInput, Prisma.ProfesseurUncheckedUpdateWithoutMatieresInput>;
    create: Prisma.XOR<Prisma.ProfesseurCreateWithoutMatieresInput, Prisma.ProfesseurUncheckedCreateWithoutMatieresInput>;
};
export type ProfesseurUpdateWithWhereUniqueWithoutMatieresInput = {
    where: Prisma.ProfesseurWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProfesseurUpdateWithoutMatieresInput, Prisma.ProfesseurUncheckedUpdateWithoutMatieresInput>;
};
export type ProfesseurUpdateManyWithWhereWithoutMatieresInput = {
    where: Prisma.ProfesseurScalarWhereInput;
    data: Prisma.XOR<Prisma.ProfesseurUpdateManyMutationInput, Prisma.ProfesseurUncheckedUpdateManyWithoutMatieresInput>;
};
export type ProfesseurScalarWhereInput = {
    AND?: Prisma.ProfesseurScalarWhereInput | Prisma.ProfesseurScalarWhereInput[];
    OR?: Prisma.ProfesseurScalarWhereInput[];
    NOT?: Prisma.ProfesseurScalarWhereInput | Prisma.ProfesseurScalarWhereInput[];
    id_prof?: Prisma.IntFilter<"Professeur"> | number;
    nom?: Prisma.StringFilter<"Professeur"> | string;
    prenom?: Prisma.StringFilter<"Professeur"> | string;
    email?: Prisma.StringFilter<"Professeur"> | string;
    mot_de_passe?: Prisma.StringFilter<"Professeur"> | string;
};
export type ProfesseurUpdateWithoutMatieresInput = {
    nom?: Prisma.StringFieldUpdateOperationsInput | string;
    prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    mot_de_passe?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type ProfesseurUncheckedUpdateWithoutMatieresInput = {
    id_prof?: Prisma.IntFieldUpdateOperationsInput | number;
    nom?: Prisma.StringFieldUpdateOperationsInput | string;
    prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    mot_de_passe?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type ProfesseurUncheckedUpdateManyWithoutMatieresInput = {
    id_prof?: Prisma.IntFieldUpdateOperationsInput | number;
    nom?: Prisma.StringFieldUpdateOperationsInput | string;
    prenom?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    mot_de_passe?: Prisma.StringFieldUpdateOperationsInput | string;
};
export type ProfesseurCountOutputType = {
    matieres: number;
};
export type ProfesseurCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    matieres?: boolean | ProfesseurCountOutputTypeCountMatieresArgs;
};
export type ProfesseurCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurCountOutputTypeSelect<ExtArgs> | null;
};
export type ProfesseurCountOutputTypeCountMatieresArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.MatiereWhereInput;
};
export type ProfesseurSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id_prof?: boolean;
    nom?: boolean;
    prenom?: boolean;
    email?: boolean;
    mot_de_passe?: boolean;
    matieres?: boolean | Prisma.Professeur$matieresArgs<ExtArgs>;
    _count?: boolean | Prisma.ProfesseurCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["professeur"]>;
export type ProfesseurSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id_prof?: boolean;
    nom?: boolean;
    prenom?: boolean;
    email?: boolean;
    mot_de_passe?: boolean;
}, ExtArgs["result"]["professeur"]>;
export type ProfesseurSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id_prof?: boolean;
    nom?: boolean;
    prenom?: boolean;
    email?: boolean;
    mot_de_passe?: boolean;
}, ExtArgs["result"]["professeur"]>;
export type ProfesseurSelectScalar = {
    id_prof?: boolean;
    nom?: boolean;
    prenom?: boolean;
    email?: boolean;
    mot_de_passe?: boolean;
};
export type ProfesseurOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id_prof" | "nom" | "prenom" | "email" | "mot_de_passe", ExtArgs["result"]["professeur"]>;
export type ProfesseurInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    matieres?: boolean | Prisma.Professeur$matieresArgs<ExtArgs>;
    _count?: boolean | Prisma.ProfesseurCountOutputTypeDefaultArgs<ExtArgs>;
};
export type ProfesseurIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type ProfesseurIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $ProfesseurPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Professeur";
    objects: {
        matieres: Prisma.$MatierePayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id_prof: number;
        nom: string;
        prenom: string;
        email: string;
        mot_de_passe: string;
    }, ExtArgs["result"]["professeur"]>;
    composites: {};
};
export type ProfesseurGetPayload<S extends boolean | null | undefined | ProfesseurDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload, S>;
export type ProfesseurCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ProfesseurFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ProfesseurCountAggregateInputType | true;
};
export interface ProfesseurDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Professeur'];
        meta: {
            name: 'Professeur';
        };
    };
    findUnique<T extends ProfesseurFindUniqueArgs>(args: Prisma.SelectSubset<T, ProfesseurFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ProfesseurClient<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ProfesseurFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ProfesseurFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProfesseurClient<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ProfesseurFindFirstArgs>(args?: Prisma.SelectSubset<T, ProfesseurFindFirstArgs<ExtArgs>>): Prisma.Prisma__ProfesseurClient<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ProfesseurFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ProfesseurFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProfesseurClient<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ProfesseurFindManyArgs>(args?: Prisma.SelectSubset<T, ProfesseurFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ProfesseurCreateArgs>(args: Prisma.SelectSubset<T, ProfesseurCreateArgs<ExtArgs>>): Prisma.Prisma__ProfesseurClient<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ProfesseurCreateManyArgs>(args?: Prisma.SelectSubset<T, ProfesseurCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ProfesseurCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ProfesseurCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ProfesseurDeleteArgs>(args: Prisma.SelectSubset<T, ProfesseurDeleteArgs<ExtArgs>>): Prisma.Prisma__ProfesseurClient<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ProfesseurUpdateArgs>(args: Prisma.SelectSubset<T, ProfesseurUpdateArgs<ExtArgs>>): Prisma.Prisma__ProfesseurClient<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ProfesseurDeleteManyArgs>(args?: Prisma.SelectSubset<T, ProfesseurDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ProfesseurUpdateManyArgs>(args: Prisma.SelectSubset<T, ProfesseurUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ProfesseurUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ProfesseurUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ProfesseurUpsertArgs>(args: Prisma.SelectSubset<T, ProfesseurUpsertArgs<ExtArgs>>): Prisma.Prisma__ProfesseurClient<runtime.Types.Result.GetResult<Prisma.$ProfesseurPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ProfesseurCountArgs>(args?: Prisma.Subset<T, ProfesseurCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ProfesseurCountAggregateOutputType> : number>;
    aggregate<T extends ProfesseurAggregateArgs>(args: Prisma.Subset<T, ProfesseurAggregateArgs>): Prisma.PrismaPromise<GetProfesseurAggregateType<T>>;
    groupBy<T extends ProfesseurGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ProfesseurGroupByArgs['orderBy'];
    } : {
        orderBy?: ProfesseurGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ProfesseurGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProfesseurGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ProfesseurFieldRefs;
}
export interface Prisma__ProfesseurClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    matieres<T extends Prisma.Professeur$matieresArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Professeur$matieresArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$MatierePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ProfesseurFieldRefs {
    readonly id_prof: Prisma.FieldRef<"Professeur", 'Int'>;
    readonly nom: Prisma.FieldRef<"Professeur", 'String'>;
    readonly prenom: Prisma.FieldRef<"Professeur", 'String'>;
    readonly email: Prisma.FieldRef<"Professeur", 'String'>;
    readonly mot_de_passe: Prisma.FieldRef<"Professeur", 'String'>;
}
export type ProfesseurFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    where: Prisma.ProfesseurWhereUniqueInput;
};
export type ProfesseurFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    where: Prisma.ProfesseurWhereUniqueInput;
};
export type ProfesseurFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    where?: Prisma.ProfesseurWhereInput;
    orderBy?: Prisma.ProfesseurOrderByWithRelationInput | Prisma.ProfesseurOrderByWithRelationInput[];
    cursor?: Prisma.ProfesseurWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProfesseurScalarFieldEnum | Prisma.ProfesseurScalarFieldEnum[];
};
export type ProfesseurFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    where?: Prisma.ProfesseurWhereInput;
    orderBy?: Prisma.ProfesseurOrderByWithRelationInput | Prisma.ProfesseurOrderByWithRelationInput[];
    cursor?: Prisma.ProfesseurWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProfesseurScalarFieldEnum | Prisma.ProfesseurScalarFieldEnum[];
};
export type ProfesseurFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    where?: Prisma.ProfesseurWhereInput;
    orderBy?: Prisma.ProfesseurOrderByWithRelationInput | Prisma.ProfesseurOrderByWithRelationInput[];
    cursor?: Prisma.ProfesseurWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProfesseurScalarFieldEnum | Prisma.ProfesseurScalarFieldEnum[];
};
export type ProfesseurCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProfesseurCreateInput, Prisma.ProfesseurUncheckedCreateInput>;
};
export type ProfesseurCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ProfesseurCreateManyInput | Prisma.ProfesseurCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ProfesseurCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    data: Prisma.ProfesseurCreateManyInput | Prisma.ProfesseurCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ProfesseurUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProfesseurUpdateInput, Prisma.ProfesseurUncheckedUpdateInput>;
    where: Prisma.ProfesseurWhereUniqueInput;
};
export type ProfesseurUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ProfesseurUpdateManyMutationInput, Prisma.ProfesseurUncheckedUpdateManyInput>;
    where?: Prisma.ProfesseurWhereInput;
    limit?: number;
};
export type ProfesseurUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProfesseurUpdateManyMutationInput, Prisma.ProfesseurUncheckedUpdateManyInput>;
    where?: Prisma.ProfesseurWhereInput;
    limit?: number;
};
export type ProfesseurUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    where: Prisma.ProfesseurWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProfesseurCreateInput, Prisma.ProfesseurUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ProfesseurUpdateInput, Prisma.ProfesseurUncheckedUpdateInput>;
};
export type ProfesseurDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
    where: Prisma.ProfesseurWhereUniqueInput;
};
export type ProfesseurDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProfesseurWhereInput;
    limit?: number;
};
export type Professeur$matieresArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.MatiereSelect<ExtArgs> | null;
    omit?: Prisma.MatiereOmit<ExtArgs> | null;
    include?: Prisma.MatiereInclude<ExtArgs> | null;
    where?: Prisma.MatiereWhereInput;
    orderBy?: Prisma.MatiereOrderByWithRelationInput | Prisma.MatiereOrderByWithRelationInput[];
    cursor?: Prisma.MatiereWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.MatiereScalarFieldEnum | Prisma.MatiereScalarFieldEnum[];
};
export type ProfesseurDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProfesseurSelect<ExtArgs> | null;
    omit?: Prisma.ProfesseurOmit<ExtArgs> | null;
    include?: Prisma.ProfesseurInclude<ExtArgs> | null;
};
export {};
