sap.ui.define([], function () {
  //Net Qty 04
  var Packaging = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "SupplierBatch",
      valueID: "SupplierBatch",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Stock Qty",
      valueID: "OnHand",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Remaining Stock",
      valueID: "RemaiStock",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Density Std.",
      valueID: "DensityStd",
      unit: false,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Density @30",
      valueID: "Density30",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Den@30 in Air",
      valueID: "DenAir",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Plan Qty",
      valueID: "VolumeObs",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Withdrawal Qty",
      valueID: "WithdrawalQty",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Plan from GR",
      valueID: "PlanGR",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Plan from Damage,Other",
      valueID: "PlanDamage",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    // {
    //   label: "Requirement Qty",
    //   valueID: "RequirementQty",
    //   unit: true,
    //   headerText: false,
    //   visibleTable: true,
    // },

    {
      label: "Withdrawal Qty in Entry Unit",
      valueID: "WithdrawalEntry",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    //Withdrawal Qty in Entry Unit
    {
      label: "Entry Unit",
      valueID: "SelectUnit",
      unit: false,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Entry Qty",
      valueID: "Qty",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Convert Qty",
      valueID: "ConvertQty",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Qty in Parallel",
      valueID: "ParallelQty",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Reason of Movement",
      valueID: "ReasonMovent",
      unit: false,
      headerText: false,
      visibleTable: true,
    },

    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
      visibleTable: true,
    },


    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
  ];

  //Net Weight 03
  var Additive = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
      visibleTable: true,
    },

    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "SupplierBatch",
      valueID: "SupplierBatch",
      unit: false,
      headerText: false,
      visibleTable: true,
    },

    {
      label: "Density @30",
      valueID: "Density30",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "ถัง",
      valueID: "DRNo",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Size",
      valueID: "Size",
      unit: false,
      headerText: false,
      visibleTable: true,
    },


    {
      label: "Stock Qty",
      valueID: "OnHand",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Use Qty",
      valueID: "UseQty",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Plan Qty in Parallel",
      valueID: "VolumeObs",
      unit: true,
      headerText: "Gross Weight",
      visibleTable: false,
    },
    {
      label: "Plan Qty",
      valueID: "VolumeObsDR",
      unit: true,
      headerText: false,
      visibleTable: false,
    },

    {
      label: "Remaining Stock",
      valueID: "RemaiStock",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Remaining Parallel",
      valueID: "remainingParallel",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Net Qty",
      valueID: "NetQty",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: "Gross Weight",
      visibleTable: true,
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: "Gross Weight",
      visibleTable: true,
    },
    {
      label: "Actual Used",
      valueID: "Actual",
      unit: true,
      headerText: "Gross Weight",
      visibleTable: true,
    },
    {
      label: "Convert Qty",
      valueID: "ConvertQty",
      unit: true,
      headerText: "Gross Weight",
      visibleTable: true,
    },
    // {
    //   label: "เต็มถัง",
    //   valueID: "FullTank",
    //   unit: false,
    //   headerText: "Gross Weight",
    //   visibleTable: true,
    // },


    // {
    //   label: "Qty in Parallel",
    //   valueID: "ParallelQty",
    //   unit: true,
    //   headerText: "Gross Weight",
    // },
    // {
    //   label: "Prod Used",
    //   valueID: "Prod",
    //   unit: true,
    //   headerText: "Net Weight",
    // },
    {
      label: "Part Full",
      valueID: "PartFull",
      unit: true,
      headerText: "Net Weight",
      visibleTable: true,
    },
    {
      label: "Part Full @Parallel Unit",
      valueID: "PartFullConvert",
      unit: true,
      headerText: "Net Weight",
      visibleTable: false,
    },

    {
      label: "L/G",
      valueID: "GainLoss",
      unit: true,
      headerText: "Net Weight",
      visibleTable: true,
    },
    {
      label: "ใช้หมดถัง",
      valueID: "EmptyTank",
      unit: false,
      headerText: "Net Weight",
      visibleTable: true,
    },
    {
      label: "Reason of Movement",
      valueID: "ReasonMovent",
      unit: false,
      headerText: "Net Weight",
      visibleTable: true,
    },

    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: "Net Weight",
      visibleTable: true,
    },


    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
  ];

  //Meter(D/L) 01
  var BaseOil = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "SupplierBatch",
      valueID: "SupplierBatch",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Stock Qty",
      valueID: "OnHand",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Density @30",
      valueID: "Den30",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Density @15",
      valueID: "Density",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Temp Observe",
      valueID: "Temperature",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Plan Qty Observe",
      valueID: "VolumeObs",
      unit: true,
      headerText: "Plan",
      visibleTable: true,
    },
    {
      label: "Remaining Stock",
      valueID: "RemaiStock",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "D/L or L",
      valueID: "DL",
      unit: false,
      headerText: "Plan",
      visibleTable: true,
    },
    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: "Plan",
      visibleTable: true,
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: "Plan",
      visibleTable: true,
    },
    // {
    //   label: "Qty Observe",
    //   valueID: "QtyObserve",
    //   unit: true,
    //   headerText: "Plan",
    // },
    {
      label: "VolumeObs",
      valueID: "VolumeObsQty",
      unit: true,
      headerText: "Plan",
      visibleTable: false,
    },
    // {
    //   label: "Remaintain Stock",
    //   valueID: "RemaiStock",
    //   unit: true,
    //   headerText: "Plan",
    //   visibleTable: false,
    // },
    {
      label: "Qty L30",
      valueID: "QtyL30",
      unit: true,
      headerText: "Plan",
      visibleTable: true,
    },
    // {
    //   label: "Entry Unit",
    //   valueID: "SelectUnit",
    //   unit: false,
    //   headerText: "Plan",
    // },
    {
      label: "Qty in Parallel",
      valueID: "ParallelQty",
      unit: true,
      headerText: "Plan",
      visibleTable: true,
    },
    {
      label: "ConvertQty",
      valueID: "ConvertQty",
      unit: true,
      headerText: "Plan",
      visibleTable: true,
    },
    {
      label: "Reason of Movement",
      valueID: "ReasonMovent",
      unit: false,
      headerText: "Plan",
      visibleTable: true,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: "Plan",
      visibleTable: true,
    },


    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
  ];

  //Mass Flow Meter 02
  var Mass = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Supplier Batch",
      valueID: "SupplierBatch",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Stock Qty",
      valueID: "OnHand",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Density @30",
      valueID: "Density30",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Plan Qty",
      valueID: "VolumeObs",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Remaining Stock",
      valueID: "RemaiStock",
      unit: true,
      headerText: false,
      visibleTable: false,
    },

    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Actual Use",
      valueID: "Actual",
      unit: true,
      headerText: false,
      visibleTable: true,
    },

    {
      label: "Entry Qty",
      valueID: "Qty",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Convert Qty",
      valueID: "ConvertQty",
      unit: true,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Qty in Parallel",
      valueID: "ParallelQty",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Reason of Movement",
      valueID: "ReasonMovent",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
      visibleTable: true,
    },


    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
      visibleTable: true,
    },
  ];


  return {
    findFormName: function (MRP) {
      var setDefault;
      if (MRP.default) {
        setDefault = MRP.default;
      } else {
        setDefault = MRP;
      }

      var Form = [];
      switch (setDefault) {
        case "R01":
        case "01":
          Form.push({ form: BaseOil, default: "01" });
          break;

        case "R02":
        case "03":
          Form.push({ form: Additive, default: "03" });
          break;

        case "P01":
        case "S01":
        case "I01":
        case "I02":
        case "04":
          Form.push({ form: Packaging, default: "04" });
          break;

        case "02":
          Form.push({ form: Mass, default: "02" });
          break;

        default:
          if (setDefault.startsWith("F")) {
            Form.push({ form: Packaging, default: "04" });
          } else {
            Form.push({ form: Packaging, default: "04" }); // Default case
          }
      }
      return Form;
      // switch (true) {
      //   case setDefault === "R01":
      //     Form.push({
      //       form: BaseOil,
      //       default: "01",
      //     });
      //     break;
      //   case setDefault === "01":
      //     Form.push({
      //       form: BaseOil,
      //       default: "01",
      //     });
      //     break;
      //   case setDefault === "R02":
      //     Form.push({
      //       form: Additive,
      //       default: "03",
      //     });
      //     break;
      //   case setDefault === "03":
      //     Form.push({
      //       form: Additive,
      //       default: "03",
      //     });
      //     break;
      //   case setDefault === "P01":
      //     Form.push({
      //       form: Packaging,
      //       default: "04",
      //     });
      //     break;
      //   case setDefault === "04":
      //     Form.push({
      //       form: Packaging,
      //       default: "04",
      //     });
      //     break;
      //   case setDefault === "S01":
      //     Form.push({
      //       form: Packaging,
      //       default: "04",
      //     });
      //     break;
      //   case setDefault === "I01":
      //     Form.push({
      //       form: Packaging,
      //       default: "04",
      //     });
      //     break;
      //   case setDefault === "I02":
      //     Form.push({
      //       form: Packaging,
      //       default: "04",
      //     });
      //     break;
      //   case setDefault.startsWith("F"):
      //     Form.push({
      //       form: Packaging,
      //       default: "04",
      //     });
      //     break;
      //   case setDefault === "02":
      //     Form.push({
      //       form: Mass,
      //       default: "02",
      //     });
      //     break;
      //   default:
      //     Form.push({
      //       form: Packaging,
      //       default: "04",
      //     });
      // }
      // return Form;
    },
  };
});
