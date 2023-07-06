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
        this.setID = 'TimeCon';
        this.objPage = this.getView().byId(this.setID);
        this.obj_btn_add = this.getView().byId('TB1');
        this.obj_btn_edit = this.getView().byId('btn_edit');
        this.obj_btn_delete = this.getView().byId('btn_delete');

      },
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



        // Clear Data Textbox
        this.clear_textbox();
      },

      _onSavePress() {
        console.log("--------- Save Click -----------");

        // this.editBinding = inx_Binding;
        // this.Editindex = indexToEdit;
        debugger


        var oModel = this.getView().getModel("Product").getData();

        var oModel_I = oModel[this.editBinding];

        var item_select = oModel_I.times_I[this.Editindex];

        item_select.Date_Sta = this.getView().byId("dp_sta").getValue();
        item_select.Time_Sta = this.getView().byId("tp_sta").getValue();
        item_select.Date_End = this.getView().byId("dp_end").getValue();
        item_select.Time_End = this.getView().byId("tp_end").getValue();
        oModel_I.times_I[this.Editindex] = item_select

        oModel[this.editBinding] = oModel_I;

        // set Binding Data --------------------------------
        this.getView().getModel("Product").setData(oModel);
        this.getView().getModel("Product").refresh(true);


        // Clear Data Textbox -----------------------------
        this.objPage.setShowFooter(false);
        this.clear_textbox();


        this.obj_btn_add.setVisible(true);
        this.obj_btn_edit.setVisible(true);
        this.obj_btn_delete.setVisible(true);

      },

      _onCancelPress: function () {
        this.objPage.setShowFooter(false);
        this.clear_textbox();

        this.obj_btn_add.setVisible(true);
        this.obj_btn_edit.setVisible(true);
        this.obj_btn_delete.setVisible(true);
      },

      clear_textbox() {

        this.getView().byId("dp_sta").setValue("");
        this.getView().byId("tp_sta").setValue("");
        this.getView().byId("dp_end").setValue("");
        this.getView().byId("tp_end").setValue("");

      },

      _handleEdit() {
        console.log("--------- Edit Click -----------");

        // -- Set Button  Visible
        this.objPage.setShowFooter(true);
        this.obj_btn_add.setVisible(false);
        this.obj_btn_edit.setVisible(false);
        this.obj_btn_delete.setVisible(false);


        //------------------------------------------------
        const tb_time = this.getView().byId("tb_time");
        var itemSelect = tb_time.getSelectedContextPaths();

        if (itemSelect.length > 0) {

          var splitData = itemSelect[0].split('/');
          var indexToEdit = splitData[splitData.length - 1];


          // -- Get Data index Of Selection
          var getmodel = this.getView();
          var v_part = getmodel.getElementBinding("Product").getPath();

          var inx_Binding = parseInt(v_part.replace(/\D/g, "")); // 0 = Index Binding data form PO Detail

          // Get Model For Add Item in table    --------------

          var oModel = this.getView().getModel("Product").getData();

          var oModel_I = oModel[inx_Binding];
          var item_select = oModel_I.times_I[indexToEdit];


          this.getView().byId("dp_sta").setValue(item_select.Date_Sta);
          this.getView().byId("tp_sta").setValue(item_select.Time_Sta);
          this.getView().byId("dp_end").setValue(item_select.Date_End);
          this.getView().byId("tp_end").setValue(item_select.Time_End);
          //this.getView().getModel("Product").refresh(true);


          this.editBinding = inx_Binding;
          this.Editindex = indexToEdit;

          console.log("item_select", item_select);
          console.log("item_select", this.getView().byId("dp_sta").getValue());
        }
      },
      _handleDel() {
        console.log("--------- Delete Click -----------");

        const tb_time = this.getView().byId("tb_time");
        var itemSelect = tb_time.getSelectedContextPaths();

        if (itemSelect.length > 0) {

          var splitData = itemSelect[0].split('/');
          var indexToDelete = splitData[splitData.length - 1];

          console.log('indexToDelete', indexToDelete);

          // ----------------------------------------------------
          // ----- Get Model ------------------------------------

          var getmodel = this.getView();
          var v_part = getmodel.getElementBinding("Product").getPath();
          console.log("v_part", v_part);
          var inx_Binding = parseInt(v_part.replace(/\D/g, "")); // 0 = Index Binding data form PO Detail

          console.log("inx_Binding", inx_Binding)
          // Get Model For Add Item in table    --------------
          var oModel = this.getView().getModel("Product").getData();

          var oModel_I = oModel[inx_Binding];

          // -- Delete Item ---------------------------
          oModel_I.times_I.splice(indexToDelete, 1);

          debugger
          //-- Re set Item Number 
          for (var i = 0; i < oModel_I.times_I.length; i++) {
            oModel_I.times_I[i].ItemNo = i + 1;
          }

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

      FormatterTimeCalhours: function (ts_times) {
        // console.log(ts_times);

        const timeDifference = this.calculateTimeDifference(
          ts_times.Date_Sta,
          ts_times.Time_Sta,
          ts_times.Date_End,
          ts_times.Time_End
        );
        return timeDifference.hours;
      },


      FormatterTimeCalMin: function (ts_times) {
        console.log(ts_times);

        const timeDifference = this.calculateTimeDifference(
          ts_times.Date_Sta,
          ts_times.Time_Sta,
          ts_times.Date_End,
          ts_times.Time_End
        );
        return timeDifference.minutes;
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


            const timeDifference = this.calculateTimeDifference(
              t_times[i].Date_Sta,
              t_times[i].Time_Sta,
              t_times[i].Date_End,
              t_times[i].Time_End
            );


            var addedTime = this.addTimes(
              v_count_H,
              v_count_M,
              timeDifference.hours,
              timeDifference.minutes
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
        return {
          hours: resultHours,
          minutes: resultMinutes
        };
      },
    });
  }
);