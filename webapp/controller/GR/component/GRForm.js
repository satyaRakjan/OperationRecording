sap.ui.define([], function () {
  //01
  //Net Qty
  var GR = [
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
      label: "Density @30C",
      valueID: "Density30",
      unit: false,
      headerText: false,
    },
    {
      label: "Density30 @Material GI",
      valueID: "DensityBom",
      unit: false,
      headerText: false,
    },
    {
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      unitPath: { path: "GRBatch>Unit" },
      headerText: false,
    },
    {
      label: "SUM(GI)",
      valueID: "SUMGI",
      unit: false,
      unitPath: { path: "GRBatch>Unit" },
      headerText: false,
    },
    {
      label: "Entry Unit",
      valueID: "SelectUnit",
      unit: false,
      headerText: false,
    },
    {
      label: "Receipt Qty",
      valueID: "Qty",
      unit: true,
      unitPath: { path: "GRBatch>Unit" },
      headerText: false,
    },

    {
      label: "Convert Qty",
      valueID: "ConvertQty",
      unit: true,
      unitPath: { path: "GRBatch>ConvertUnit" },
      headerText: false,
    },
    {
      label: "Qty in Parallel",
      valueID: "ParallelQty",
      unitPath: { path: "GRBatch>ParallelUoM" },
      unit: true,
      headerText: false,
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
      headerText: false,
    },
    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
    },
    {
      label: "Fraction",
      valueID: "RefItem",
      unit: false,
      headerText: false,
    }
  ];
  //02
  //Measurement
  var Measurement = [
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
      unitPath: { path: "GRBatch>Unit" },
      headerText: false,
    },
    {
      label: "Dip Before",
      valueID: "DipBefore",
      unit: true,
      unitPath: { value: "mm" },
      headerText: false,
    },
    {
      label: "Temp Before",
      valueID: "TempBefore",
      unit: true,
      unitPath: { value: "C" },
      headerText: false,
    },
    {
      label: "Dip After",
      valueID: "DipAfter",
      unit: true,
      unitPath: { value: "mm" },
      headerText: false,
    },
  
    {
      label: "Temp After",
      valueID: "TempAfter",
      unit: true,
      unitPath: { value: "C" },
      headerText: false,
    },
    {
      label: "Blend TopUp",
      valueID: "BTU",
      unit: false,
      unitPath:"",
      headerText: false,
    },
    {
      label: "Density @30C",
      valueID: "Density30",
      unit: false,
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
      label: "Manual",
      valueID: "ManualL30",
      unit: false,
      headerText: false,
    },
    {
      label: "Qty@30 Before",
      valueID: "QtyObsBefore",
      unit: true,
      unitPath: { path: "GRBatch>Unit" },
      headerText: false,
    },
    {
      label: "Qty@30 After",
      valueID: "QtyObsAfter",
      unit: true,
      unitPath: { path: "GRBatch>Unit" },
      headerText: false,
    },


    {
      label: "Qty@30",
      valueID: "VolumeObs",
      unit: true,
      unitPath: { value: "L30" },
      headerText: false,
    },
    {
      label: "Qty in Parallel",
      valueID: "ParallelQty",
      unitPath: { path: "GRBatch>ParallelUoM" },
      unit: true,
      headerText: false,
    },
    // {
    //   label: "LOB Before, LOB After",
    //   valueID: "ConvertLOB",
    //   unitPath: { value: "LOB" },
    //   unit: true,
    //   headerText: false,
    // },
    // {
    //   label: "",
    //   valueID: "ConvertQty",
    //   unit: true,
    //   unitPath: { path: "GRBatch>ConvertUom" },

    //   headerText: false,
    // },
    {
      label: "Estimate @30C",
      valueID: "EstimateQty",
      unit: true,
      headerText: false,
    },
    // {
    //   label: "Reason of Movement",
    //   valueID: "ReasonMovent",
    //   unit: false,
    //   headerText: false,
    // },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
    },
  

  ];

  var Scale = [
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
      label: "Density @30C",
      valueID: "Density30",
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
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      unitPath: { path: "GRBatch>Unit" },
      headerText: false,
    },
    // {
    //   label: "Entry Unit",
    //   valueID: "SelectUnit",
    //   unit: false,
    //   headerText: false,
    // },
    {
      label: "Volume Before",
      valueID: "VolBefore",
      unit: false,
      headerText: false,
    },
    {
      label: "Volume After",
      valueID: "VolAfter",
      unit: false,
      headerText: false,
    },
    {
      label: "Blend TopUp",
      valueID: "BTU",
      unit: false,
      unitPath:"",
      headerText: false,
    },
    // {
    //   label: "L/G Qty",
    //   valueID: "LossGainQty",
    //   unit: true,
    //   headerText: false,
    // },
    {
      label: "Receipt Qty",
      valueID: "Qty",
      unit: true,
      unitPath: { path: "GRBatch>Unit" },
      headerText: false,
    },
    {
      label: "Qty in Parallel",
      valueID: "ParallelQty",
      unitPath: { path: "GRBatch>ParallelUoM" },
      unit: true,
      headerText: false,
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
      headerText: false,
    },
    {
      label: "CreateBy",
      valueID: "CreateBy",
      unit: false,
      headerText: false,
    },
    {
      label: "ChangeBy",
      valueID: "ChangeBy",
      unit: false,
      headerText: false,
    },
    {
      label: "PostingDate",
      valueID: "PostingDate",
      unit: false,
      headerText: false,
    },
    {
      label: "RefItem",
      valueID: "RefItem",
      unit: false,
      headerText: false,
    }
  ];

  return {
    findFormName: function (MRP) {
      
      var Form = [];
      if (MRP.startsWith("F") || MRP.startsWith("I") || MRP.startsWith("J")) {
        Form.push({
          form: GR,
        });
      } else if (MRP === "01") {
        Form.push({
          form: GR,
        });
      } else if (MRP === "02") {
        Form.push({
          form: Measurement,
        });
      }else if (MRP === "03") {
        Form.push({
          form: Scale,
        });
      }  else {
        Form.push({
          form: GR,
        });
      }
      // switch (MRP) {
      //   case "F20":
      //     Form.push({
      //       form: GR,
      //     });
      //     break;
      // }
      return Form;
    },
  };
});
