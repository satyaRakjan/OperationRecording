sap.ui.define(["sap/ui/core/mvc/Controller",
  "sap/ui/core/date/UI5Date",
  "sap/ui/core/Core",



], function (BaseController, UI5Date, Core) {
  "use strict";

  return BaseController.extend("zppe0021.controller.Items.TimeCon", {

    onInit() {

      console.log("TimeCon _DEV");
    },

    _data: {
      "date": UI5Date.getInstance(),
      "time": UI5Date.getInstance()
    },



    _handleAdd() {
      console.log("--------- Add Click -----------");


      // Get the element by its ID

      // console.log('dp_sta:', this.getView().byId("dp_sta").getValue());
      // console.log('tp_sta:', this.getView().byId("tp_sta").getValue());
      // console.log('dp_end:', this.getView().byId("dp_end").getValue());
      // console.log('tp_end:', this.getView().byId("tp_end").getValue());

      // const startDate = '2023-06-28';
      // const startTime = '09:00';
      // const endDate = '2023-06-28';
      // const endTime = '13:30';

      const startDate = this.getView().byId("dp_sta").getValue();
      const startTime = this.getView().byId("tp_sta").getValue();
      const endDate = this.getView().byId("dp_end").getValue();
      const endTime = this.getView().byId("tp_end").getValue();

      const timeDifference = this.calculateTimeDifference(startDate, startTime, endDate, endTime);

      console.log('Hour Difference:', timeDifference.hours);
      console.log('Minute Difference:', timeDifference.minutes);


      console.log(this._POId);
      const table_i = this.getView().byId("table").getBindingContext();
      console.log('table_i:', table_i);


      // Get Model PO Item Binding    --------------

      console.log(this.getView().getBinding("/0"));

      var inx_Binding = 0; // 0 = Index Binding data form PO Detail 





      // Get Model For Add Item in table    --------------

      var oModel = this.getView().getModel("Product").getData();
      console.log('oModel:', oModel);

      var oModel_I = oModel[inx_Binding];
      console.log('oModel_I:', oModel_I);


      console.log('oModel_I.times_I:', oModel_I.times_I);

      var oModel_ti = new sap.ui.model.json.JSONModel();

      oModel_ti.setData(oModel_I.times_I);
      console.log('oModel_ti:', oModel_ti.getData());


      // GET the maximum value
      var max = oModel_I.times_I[0].ItemNo;

      // Iterate over the JSON array to find the maximum value
      for (var i = 1; i < oModel_I.times_I.length; i++) {
        if (oModel_I.times_I[i].ItemNo > max) {
          max = oModel_I.times_I[i].ItemNo;
        }
      }

      var max_i = parseInt(max);
      max_i += 1;
      console.log("Maximum value:", max_i);

      //---  Create a new item to add ---------------
      var newItem = {
        "ItemNo": max_i,
        "Date_Sta": startDate,
        "Time_Sta": startTime,
        "Date_End": endDate,
        "Time_End": endTime,
        "H": timeDifference.hours,
        "Min": timeDifference.minutes
      };

      oModel_I.times_I.push(newItem);
      console.log('oModel_I.times_I:', oModel_I.times_I);

      console.log('oModel_I:', oModel_I);
      oModel[inx_Binding] = oModel_I;
      console.log('oModel_0:', oModel[inx_Binding]);


      // set Binding Data --------------------------------
      this.getView().getModel("Product").setData(oModel);


    },


    _handleDel() {
      console.log("--------- Delete Click -----------");


    },

    calculateTimeDifference(startDate, startTime, endDate, endTime) {
      const startDateTime = new Date(startDate + ' ' + startTime);
      const endDateTime = new Date(endDate + ' ' + endTime);

      const diffInMilliseconds = endDateTime - startDateTime;

      const hours = Math.floor(diffInMilliseconds / (1000 * 60 * 60));
      const minutes = Math.floor((diffInMilliseconds % (1000 * 60 * 60)) / (1000 * 60));

      return {
        hours: hours,
        minutes: minutes
      };
    },
  });
});