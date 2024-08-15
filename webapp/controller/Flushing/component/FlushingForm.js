sap.ui.define([], function () {
  //04
  var FormNetQty = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      header: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      header: false,
    },
    {
      label: "Movement",
      valueID: "InOut",
      unit: false,
      header: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: "StorageUnit",
      header: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      header: false,
    },
    {
      label: "SupplierBatch",
      valueID: "SupplierBatch",
      unit: false,
      headerText: false,
    },
    {
      label: "Density Std",
      valueID: "Density",
      unit: false,
      header: false,
    },
    {
      label: "Density @30",
      valueID: "Density30",
      unit: false,
      header: false,
    },
    {
      label: "Remaining Stock",
      valueID: "RemaiStock",
      unit: true,
      headerText: false,
      visibleTable: false,
    },
    {
      label: "Entry Unit",
      valueID: "SelectUnit",
      unit: false,
    },
    {
      label: "Withdrawal/Receive Qty",
      valueID: "Qty",
      unit: true,
      header: false,
    },
    {
      label: "ConvertQty ",
      valueID: "ConvertQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Qty in Parallel",
      valueID: "ParallelQty",
      unit: true,
      headerText: false,
    },

    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      header: false,
    },
    ///addition
  ];

  //02
  var FormMassFlow = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      headerText: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      header: false,
    },
    {
      label: "Movement",
      valueID: "InOut",
      unit: false,
      header: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: false,
      headerText: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
    {
      label: "SupplierBatch",
      valueID: "SupplierBatch",
      unit: false,
      headerText: false,
    },
    {
      label: "Density Std",
      valueID: "Density",
      unit: false,
      header: false,
    },
    {
      label: "Density @30",
      valueID: "Density30",
      unit: false,
      header: false,
    },
    {
      label: "Remaining Stock",
      valueID: "RemaiStock",
      unit: true,
      headerText: false,
    },
    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: false,
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: false,
    },
    {
      label: "Actual Use",
      valueID: "Actual",
      unit: true,
      headerText: false,
    },
    {
      label: "Convert Qty",
      valueID: "ConvertQty",
      unit: true,
      header: false,
    },
    // {
    //   label: "Qty in Parallel",
    //   valueID: "ParallelQty",
    //   unit: true,
    //   headerText: false,
    //   visibleTable: false,
    // },
    {
      label: "Convert Unit",
      valueID: "ConvertUnit",
      unit: true,
      header: false,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
  ];

  //01
  var FlushIN = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      header: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      header: false,
    },
    {
      label: "Movement",
      valueID: "InOut",
      unit: false,
      header: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: "StorageUnit",
      header: false,
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
      header: false,
    },
 
    {
      label: "Density Std",
      valueID: "Density",
      unit: false,
      header: false,
    },
    {
      label: "Density @30",
      valueID: "Density30",
      unit: false,
      header: false,
    },
    {
      label: "Entry Unit",
      valueID: "SelectUnit",
      unit: false,
    },
    {
      label: "Receipt Qty",
      valueID: "Qty",
      unit: true,
      header: false,
    },
    {
      label: "Unit",
      valueID: "Unit",
      unit: true,
      header: false,
    },
    {
      label: "Convert Qty",
      valueID: "ConvertQty",
      unit: true,
      header: false,
    },
    {
      label: "Qty in Parallel",
      valueID: "ParallelQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Convert Unit",
      valueID: "ConvertUnit",
      unit: true,
      header: false,
    },
    {
      label: "Reason of Movement",
      valueID: "ReasonMovent",
      unit: false,
      headerText: false,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      header: false,
    },
  ];

  //02
  var Measurement = [
    {
      label: "Item No",
      valueID: "ItemNo",
      unit: false,
      header: false,
    },
    {
      label: "Status",
      valueID: "Status",
      unit: false,
      headerText: false,
    },
    {
      label: "Material",
      valueID: "Material",
      unit: false,
      header: false,
    },
    {
      label: "Movement",
      valueID: "InOut",
      unit: false,
      header: false,
    },
    {
      label: "Stroage Location",
      valueID: "Location",
      unit: "StorageUnit",
      headerText: false,
    },
    {
      label: "Batch",
      valueID: "Batch",
      unit: false,
      headerText: false,
    },
  
    {
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Dip Before",
      valueID: "DipBefore",
      unit: true,
      headerText: false,
    },
    {
      label: "Dip After",
      valueID: "DipAfter",
      unit: true,
      headerText: false,
    },
    {
      label: "Temp Before",
      valueID: "TempBefore",
      unit: true,
      headerText: false,
    },
    {
      label: "Temp After",
      valueID: "TempAfter",
      unit: true,
      headerText: false,
    },
    {
      label: "Density @15C",
      valueID: "Density",
      unit: false,
      headerText: false,
    },
    {
      label: "Last Batch",
      valueID: "LastBatch",
      unit: false,
      headerText: false,
    },
    {
      label: "QtyObs Before",
      valueID: "QtyObsBefore",
      unit: true,
      headerText: false,
    },
    {
      label: "QtyObs After",
      valueID: "QtyObsAfter",
      unit: true,
      headerText: false,
    },
    {
      label: "Qty Obs",
      valueID: "VolumeObs",
      unit: true,
      headerText: false,
    },
    {
      label: "Qty in Parallel ",
      valueID: "ConvertQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Estimate @15C",
      valueID: "EstimateQty",
      unit: true,
      headerText: false,
    },
    // {
    //   label: "Loss/Gain Qty",
    //   valueID: "LossGainQty",
    //   unit: true,
    //   headerText: false,
    // },
    // {
    //   label: "Loss/Gain Percent",
    //   valueID: "LossGainPercent",
    //   unit: true,
    //   headerText: false,
    // },
    // {
    //   label: "Receipt Qty",
    //   valueID: "Qty",
    //   unit: true,
    //   headerText: false,
    // },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
  ];

  return {
    findFormName: function (sType, sScreen) {
      var setform;
      if (sType === false) {
        //04
        if (sScreen === "02") {
          setform = FormMassFlow;
          //02
        } else if (sScreen === "04") {
          setform = FormNetQty;
        } else {
          setform = FormNetQty;
        }
      } else {
        if (sScreen === "01") {
          setform = FlushIN;
        }
        // else if (sScreen === "02") {
        //   setform = Measurement;
        // } else {
        //   setform = FlushIN;
        // }
      }
      return setform;
    },
  };
});
