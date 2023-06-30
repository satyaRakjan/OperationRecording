sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/date/UI5Date",
    "sap/ui/core/Core",
  ],
  function (BaseController, UI5Date, Core) {
    "use strict";

    return BaseController.extend("zppe0021.controller.Items.TimeCon", {
      onInit() {
        //   var oEventBus = sap.ui.getCore().getEventBus();
        //  var BindingItem = oEventBus.subscribe("Item", "get_param", this._get_param, this);
        //   console.log("TimeCon _DEV" , BindingItem);
      },
      // _get_param: function (sChanel, sEvent, oData) {
      //   this.BindingItem = oData.Item ;

      //   console.log("_get_param item" ,this.BindingItem );
      // },
      _data: {
        date: UI5Date.getInstance(),
        time: UI5Date.getInstance(),
      },

      _handleAdd() {
        console.log("--------- Add Click -----------");
        // console.log("Add Click _get_param item" ,this.BindingItem );
        // Get the element by its ID
        const startDate = this.getView().byId("dp_sta").getValue();
        const startTime = this.getView().byId("tp_sta").getValue();
        const endDate = this.getView().byId("dp_end").getValue();
        const endTime = this.getView().byId("tp_end").getValue();

        const timeDifference = this.calculateTimeDifference(
          startDate,
          startTime,
          endDate,
          endTime
        );

        // Get Model PO Item Binding    --------------

        // console.log(this.getView().getBinding("/0"));
        var getmodel = this.getView();
        // console.log(getmodel.getElementBinding("Product").getPath());
        var v_part = getmodel.getElementBinding("Product").getPath();

        var inx_Binding = parseInt(v_part.replace(/\D/g, "")); // 0 = Index Binding data form PO Detail
        // console.log("inx_Binding",inx_Binding);

        // Get Model For Add Item in table    --------------

        var oModel = this.getView().getModel("Product").getData();
        // console.log("oModel:", oModel);

        var oModel_I = oModel[inx_Binding];

        // convert To JSONModel
        // var oModel_ti = new sap.ui.model.json.JSONModel();
        // oModel_ti.setData(oModel_I.times_I);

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

        //---  Create a new item to add ---------------
        var newItem = {
          ItemNo: max_i,
          Date_Sta: startDate,
          Time_Sta: startTime,
          Date_End: endDate,
          Time_End: endTime,
          H: timeDifference.hours,
          Min: timeDifference.minutes,
        };

        oModel_I.times_I.push(newItem);
        oModel[inx_Binding] = oModel_I;

        // set Binding Data --------------------------------
        this.getView().getModel("Product").setData(oModel);
        this.getView().getModel("Product").refresh(true);
      },
      _handleEdit() {
        console.log("--------- Edit Click -----------");

        const tb_time = this.getView().byId("tb_time");
        var itemSelect = tb_time.getSelectedContextPaths();
        if (itemSelect.length > 0) {
          console.log(tb_time.getSelectedContextPaths()[0]);
          var indexToEdit = parseInt(
            tb_time.getSelectedContextPaths()[0].replace(/\D/g, "")
          );
          console.log(indexToEdit);
        }
      },
      _handleDel() {
        console.log("--------- Delete Click -----------");

        const tb_time = this.getView().byId("tb_time");
        var itemSelect = tb_time.getSelectedContextPaths();
        if (itemSelect.length > 0) {
          var indexToDelete = parseInt(
            itemSelect[0].replace(/\D/g, "")
          );
          // console.log(indexToDelete);

          // ----------------------------------------------------
          // ----- Get Model ------------------------------------

          var getmodel = this.getView();
          var v_part = getmodel.getElementBinding("Product").getPath();

          var inx_Binding = parseInt(v_part.replace(/\D/g, "")); // 0 = Index Binding data form PO Detail

          // Get Model For Add Item in table    --------------
          var oModel = this.getView().getModel("Product").getData();

          var oModel_I = oModel[inx_Binding];

          // console.log("oModel_ti", oModel_I.times_I)
          // console.log(oModel_ti)

          // -- Delete Item ---------------------------
          oModel_I.times_I.splice(indexToDelete, 1);
          oModel[inx_Binding] = oModel_I;

          // set Binding Data --------------------------------
          this.getView().getModel("Product").setData(oModel);
          this.getView().getModel("Product").refresh(true);
        }
      },

      calculateTimeDifference(startDate, startTime, endDate, endTime) {
        const startDateTime = new Date(startDate + " " + startTime);
        const endDateTime = new Date(endDate + " " + endTime);

        const diffInMilliseconds = endDateTime - startDateTime;

        const hours = Math.floor(diffInMilliseconds / (1000 * 60 * 60));
        const minutes = Math.floor(
          (diffInMilliseconds % (1000 * 60 * 60)) / (1000 * 60)
        );

        return {
          hours: hours,
          minutes: minutes,
        };
      },

      FormatterTimeCount: function (t_times) {
        if (t_times !== null) {
          console.log(t_times);
          // GET the maximum value
          var v_count_H = 0; // -- H
          var v_count_M = 0; // -- Min

          // Iterate over the JSON array to find the maximum value
          for (var i = 0; i < t_times.length; i++) {
            console.log("s_time" + t_times[i]);

            var addedTime = this.addTimes(
              v_count_H,
              v_count_M,
              t_times[i].H,
              t_times[i].Min
            );

            v_count_H = addedTime.hours;
            v_count_M = addedTime.minutes;
          }

          addedTime = null;
        }
        return v_count_H + "H" + v_count_M + "Min";
      },

      addTimes: function (h1, min1, h2, min2) {
        var totalMinutes = h1 * 60 + min1 + (h2 * 60 + min2);
        var resultHours = Math.floor(totalMinutes / 60);
        var resultMinutes = totalMinutes % 60;
        return { hours: resultHours, minutes: resultMinutes };
      },
    });
  }
);
