sap.ui.define([], function () {
  var Packaging = [
    {
      label: "Stroage Location",
      valueID: "StorageLocation",
      unit: "StorageUnit",
    },
    {
      label: "Batch No",
      valueID: "Batch",
      unit: false,
    },
    {
      label: "Requirement Qty:(Plan)",
      valueID: "RequirementQty",
      unit: "Unit",
    },
    {
      label: "Withdrawal Qty",
      valueID: "WithdrawalQty",
      unit: "Unit",
    },
    {
      label: "Entry Qty",
      valueID: "EntryQty",
      unit: "Unit",
    },
    {
      label: "Remark",
      valueID: "Remark",
      unit: false,
    },
  ];

  var AdditivePlan = [
    {
      label: "Litres 30C",
      valueID: "litres30C",
      unit: false,
    },
    {
      label: "Litres Observe",
      valueID: "litresObserve",
      unit: false,
    },
  ];

  var AdditiveActual = [
    {
      label: "Litres Observe",
      valueID: "litresObserve",
      unit: false,
    },
    {
      label: "Litres 30C",
      valueID: "litres30C",
      unit: false,
    },
  ];

  var BaseOil = [
    {
      label: "Before Used",
      valueID: "BeforeUsed",
      unit: "Unit",
    },
    {
      label: "After Used",
      valueID: "AfterUsed",
      unit: "Unit",
    },
    {
      label: "Qty Observe",
      valueID: "QtyObserve",
      unit: "Unit",
    },
    {
      label: "Temp Observe",
      valueID: "TempObserve",
      unit: "TempUnit",
    },
    {
      label: "Qty L30",
      valueID: "QtyL30",
      unit: "Unit",
    },
  ];

  return {
    findFormName: function (MRP) {
      var Form = [];
      var mainForm = { header: "", form: Packaging };
      // Process the data or perform any logic here
      switch (MRP) {
        case "R01":
          Form.push(mainForm);
          Form.push({ header: "Meter", form: BaseOil });
          break;
        case "R02":
          Form.push(mainForm);
          Form.push({ header: "Plan", form: AdditivePlan });
          Form.push({ header: "Actual", form: AdditiveActual });
          break;
        case "P01":
          Form.push(mainForm);
          break;
        case "S01":
          break;
      }
      return Form;
    },
  };

  // function findFormName(MRP) {
  //   var Form;
  //   switch (MRP) {
  //     case "R01":
  //       Form = BaseOil;
  //       break;
  //     case "R02":
  //       Form = Additive;
  //       break;
  //     case "P01":
  //       Form = Packaging;
  //       break;
  //     case "S01":
  //       break;
  //   }
  //   return Form;
  // };
});
