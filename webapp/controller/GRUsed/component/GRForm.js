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
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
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


  return {
    findFormName: function (MRP) {
      var Form = [{ form: GR }];
      // if (MRP.includes("F") || MRP.includes("I") || MRP.includes("J")) {
      //   Form.push({
      //     form: GR,
      //   });
      // } else if (MRP === "01") {
      //   Form.push({
      //     form: GR,
      //   });
      // } else if (MRP === "02") {
      //   Form.push({
      //     form: Measurement,
      //   });
      // }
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
