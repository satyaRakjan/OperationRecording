sap.ui.define([], function () {
  var Packaging = [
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
      label: "Storage Location",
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
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Withdrawal Qty",
      valueID: "WithdrawalQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Entry Qty",
      valueID: "Qty",
      unit: true,
      headerText: false,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
  ];

  var Additive = [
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
      label: "Storage Location",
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
      label: "Size",
      valueID: "Size",
      unit: false,
      headerText: false,
    },
    {
      label: "Qty",
      valueID: "Qty",
      unit: true,
      headerText: false,
    },
    {
      label: "Net Qty",
      valueID: "NetQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: "Gross Weight",
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: "Gross Weight",
    },
    {
      label: "Actual Used",
      valueID: "Actual",
      unit: true,
      headerText: "Net Weight",
    },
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
    },
    {
      label: "L/G",
      valueID: "GainLoss",
      unit: true,
      headerText: "Net Weight",
    },
  ];

  var BaseOil = [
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
      label: "Storage  Location",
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
      label: "Density",
      valueID: "Density",
      unit: false,
      headerText: false,
    },
    {
      label: "Before Used",
      valueID: "MeterBefore",
      unit: true,
      headerText: "Meter",
    },
    {
      label: "After Used",
      valueID: "MeterAfter",
      unit: true,
      headerText: "Meter",
    },
    {
      label: "Qty Observe",
      valueID: "QtyObserve",
      unit: true,
      headerText: "Meter",
    },
    {
      label: "Temp Observe",
      valueID: "Temperature",
      unit: true,
      headerText: "Meter",
    },
    {
      label: "Qty L30",
      valueID: "QtyL30",
      unit: true,
      headerText: "Meter",
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: "Meter",
    },
  ];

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
      label: "Storage Location",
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
      label: "Requirement Qty",
      valueID: "RequirementQty",
      unit: true,
      headerText: false,
    },
    {
      label: "Withdrawal Qty",
      valueID: "Qty",
      unit: true,
      headerText: false,
    },
    {
      label: "Remark",
      valueID: "ItemText",
      unit: false,
      headerText: false,
    },
  ];

  return {
    findFormName: function (MRP) {
      var Form = [];
      switch (MRP) {
        case "R01":
          Form.push({
            form: BaseOil,
            default: "01",
          });
          break;
        case "01":
          Form.push({
            form: BaseOil,
          });
          break;
        case "R02":
          Form.push({
            form: Additive,
            default: "02",
          });
          break;
        case "02":
          Form.push({
            form: Additive,
          });
          break;
        case "P01":
          Form.push({
            form: Packaging,
            default: "03",
          });
          break;
        case "03":
          Form.push({
            form: Packaging,
          });
          break;
        case "S01":
          Form.push({
            form: Packaging,
            default: "03",
          });
          break;
        case "I01":
          Form.push({
            form: Packaging,
            default: "03",
          });
          break;
        case "I02":
          Form.push({
            form: Packaging,
            default: "03",
          });
          break;
        case "F30":
          Form.push({
            form: Packaging,
            default: "03",
          });
          break;
        case "F20":
          Form.push({
            form: GR,
          });
          break;
      }
      return Form;
    },
  };
});
