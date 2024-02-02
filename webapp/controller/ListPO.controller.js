sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "zppe0021/baseController/formatDateInput",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (
    Controller,
    Filter,
    FilterOperator,
    JSONModel,
    formatDateInput,
    Fragment,
    MessageBox
  ) {
    "use strict";

    return Controller.extend("zppe0021.controller.ListPO", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          ProductionOrderListSet: [],
          TempOrderListSet: [],
          OrderStatus: [],
          UserID: [],
          WorkCenter: [],
          Shift: [],
          OrderType: [],
        });

        this.getView().setModel(oModel, "ListPO");
        this.oRouter
          .getRoute("RouteListPO")
          .attachPatternMatched(this._onProductMatched, this);
        var oView = this.getView();

        this._assignUser = Fragment.load({
          id: this.createId("assignDialog"),
          name: "zppe0021.view.fragment.assignUser",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      },
      _onProductMatched: function (oEvent) {
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._Shift = oEvent.getParameter("arguments").Shift;
        this.getTable = this.getView().byId("tablePO");
        this.getTable.setBusy(true);
        // var getFilter = sap.ui.getCore().getModel("goabalFilter");
        // this._getFilter = this.getOwnerComponent()
        //   .getModel("FilterModel")
        //   .getProperty("/Filter");
        var dateArray = this._SchedDate.split("to");
        var setDateFilter;
        if (dateArray.length > 1) {
          setDateFilter = new Filter(
            "ScheduledDate",
            "BT",
            dateArray[0],
            dateArray[1]
          );
        } else {
          setDateFilter = new Filter("ScheduledDate", "EQ", this._SchedDate);
        }

        this.getFilter = [
          setDateFilter,
          new Filter("Plant", "EQ", this._Plant),
        ];

        var that = this;
        if (this._WorkCenter !== "All") {
          var workCenterArray = this._WorkCenter.split(",");
          console.log(workCenterArray);
          workCenterArray.forEach(function (object) {
            that.getFilter.push(new Filter("WorkCenter", "EQ", object));
          });
        }
        if (this._Shift !== "All") {
          var ShiftArray = this._Shift.split(",");
          ShiftArray.forEach(function (object) {
            that.getFilter.push(new Filter("Shift", "EQ", object));
          });
        }

        this.refreshView(this.getFilter);
      },
      refreshView: function (sFilter) {
        console.log(sFilter);
        var oModel = this.getView().getModel("ListPO");

        var getOdata = this.fetchOdata(
          "ProductionOrderListSet",
          false,
          sFilter
        );

        getOdata
          .then(
            function (data) {
              // console.log(data);
              console.log(data.results);
              var getCombine = [];
              var getOrderStatus = [];
              var getUserID = [];
              var getShift = [];
              var getWorkCenter = [];
              var getOrderType = [];
              var conpieObje = [...data.results];
              Object.entries(data.results).forEach(([key, value]) => {
                if (value.CombinationOrder !== "") {
                  getCombine.push(value.CombinationOrder);
                }
                getOrderStatus.push(value.OrderStatus);
                getUserID.push(value.UserID);
                getShift.push(value.Shift);
                getWorkCenter.push(value.WorkCenter);
                getOrderType.push(value.OrderType);
              });
              var uniqueArray = getCombine.filter(function (item, pos) {
                return getCombine.indexOf(item) == pos;
              });
              const filteredArray = conpieObje.filter(
                (obj) => !uniqueArray.includes(obj.ProductionOrder)
              );

              var uniqueOrderStatus = [...new Set(getOrderStatus)];
              var uniqueUserID = [...new Set(getUserID)];
              var uniqueShift = [...new Set(getShift)];
              var uniqueWorkCente = [...new Set(getWorkCenter)];
              var uniqueOrderType = [...new Set(getOrderType)];

              oModel.setProperty("/TempOrderListSet", data.results);
              oModel.setProperty("/ProductionOrderListSet", filteredArray);
              oModel.setProperty("/OrderStatus", uniqueOrderStatus);
              oModel.setProperty("/UserID", uniqueUserID);
              oModel.setProperty("/Shift", uniqueShift);
              oModel.setProperty("/WorkCenter", uniqueWorkCente);
              oModel.setProperty("/OrderType", uniqueOrderType);

              this.getTable.setBusy(false);
              oModel.refresh(true);
            }.bind(this)
          )
          .catch(function (oError) {
            console.log(oError);
          });
      },
      createOdata: function (EntityName, oVal) {
        var that = this;

        return new Promise(function (resolve, reject) {
          that._oModel.create("/" + EntityName, oVal, {
            success: (oData, response) => {
              var msg = JSON.parse(response.headers["sap-message"]);
              console.log(response.headers["sap-message"]);
              resolve(msg);
            },
            error: (oError) => {
              console.log(oError);
              reject(oError);
            },
          });
        });
      },
      fetchOdata: function (EntityName, oExpand, oFilter) {
        var setFilter = [],
          setExpand = {
            $format: "json",
          };
        if (oFilter !== false) {
          setFilter = oFilter;
        }
        if (oExpand !== false) {
          setExpand = {
            $expand: oExpand,
            $format: "json",
          };
        }
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: setFilter,
            method: "GET",
            urlParameters: setExpand,
            success: (oData) => {
              resolve(oData);
            },
            error: (oError) => {
              reject(oError);
            },
          });
        });
      },
      _handleEdit: function () {
        var POTable = this.getView().byId("tablePO"),
          CurrentType = POTable.getItems()[0].getType(),
          setType;

        if (CurrentType === "DetailAndActive") {
          setType = "Navigation";
        } else if (CurrentType === "Navigation") {
          setType = "DetailAndActive";
        }
        POTable.getItems().forEach(function (item) {
          item.setType(setType);
        });
        // GIBatchPage.setShowFooter(footerState);
        // this._oModel.removeData();
      },
      _handleAssignUser: async function (oEvent) {
        var oModel = this.getView().getModel("ListPO");
        var oCell = oEvent.getSource().getBindingContext("ListPO");
        console.log(oCell.getProperty("ProductionOrder"));
        var getUser = this.fetchOdata("GetUserSet", false, [
          new Filter("WorkCenter", "EQ", oCell.getProperty("WorkCenter")),
        ]);
        console.log(oCell.getProperty("ProductionOrder"));
        // var getUser = new Promise((resolve, reject) => {
        //   var setPath =
        //     "/GetUserSet(UserID='',ProductionOrder='" +
        //     oCell.getProperty("ProductionOrder") +
        //     "')";
        //   console.log(setPath);
        //   this._oModel.read(setPath, {
        //     method: "GET",
        //     success: (oData) => {
        //       console.log(oData);
        //       resolve(oData);
        //     },
        //     error: (oError) => {
        //       reject(0);
        //     },
        //   });
        // });
        // var sUser = await getUser;
        // console.log(sUser);
        var setUser = await getUser;
        if (setUser) {
          this._assignUser.then(
            function (oDialog) {
              this.oAssignUser = oDialog;
              var oDialogModel = new JSONModel({
                listItem: setUser.results,
                ProductionOrder: oCell.getProperty("ProductionOrder"),
              });
              oDialog.setModel(oDialogModel, "dialog");
              console.log(oDialog.getModel("dialog"));
              // // this._UpdateTable(0, newBatch);
              oDialog.open();
              oDialog.getModel("dialog").refresh(true);
            }.bind(this)
          );
        }
      },
      _onSearchTable: function (oEvent) {
        var sValue = oEvent.getParameters("value").newValue;
        var oFilter = [
          new Filter("UserID", FilterOperator.Contains, sValue),
          new Filter("UserDesc", FilterOperator.Contains, sValue),
        ];

        var userTable = Fragment.byId(
          this.createId("assignDialog"),
          "_Usertable"
        );
        var oBinding = userTable.getBinding("items");
        oFilter = new sap.ui.model.Filter(oFilter, false);
        oBinding.filter([oFilter]);
      },
      _onSaveAssignUser: async function (oEvent) {
        var userTable = Fragment.byId(
          this.createId("assignDialog"),
          "_Usertable"
        );

        var getPoOrder = this.oAssignUser
          .getModel("dialog")
          .getProperty("/ProductionOrder");

        var getSelect = userTable
          .getSelectedItem()
          .getBindingContext("dialog")
          .getObject();

        var oModel = this.getView().getModel("ListPO");

        getSelect.ProductionOrder = getPoOrder;
        // console.log(getSelect);
        var result = await this.createOdata("GetUserSet", getSelect);
        if (result.severity === "success") {
          this.refreshView(this.getFilter);
          MessageBox.information(result.message);
          this.oAssignUser.close();
        } else {
          this.oAssignUser.close();
        }
        // this.oAssignUser.close();
        // this.refreshView(this.getOdata);
      },
      _onCancelButtonPress: function (sEvent) {
        // var inPutDialog = Fragment.byId(
        //   this.createId("addPoFragment"),
        //   "ProductCodeIuput"
        // );
        // inPutDialog.setValue();
        this.oAssignUser.close();
      },
      onSearch: function () {
        var filterrBar = this.getView().byId("filterbar");
        var aTableFilters = filterrBar
          .getFilterGroupItems()
          .reduce(function (aResult, oFilterGroupItem) {
            var oControl = oFilterGroupItem.getControl(),
              aSelectedKeys,
              aFilters;
            if (
              oFilterGroupItem.getName() === "ScheduledDate" &&
              oControl.getValue() !== undefined
            ) {
              var setDateObj = { operator: "", values: [] };
              if (
                oControl.getValue().operator == "DATERANGE" ||
                oControl.getValue().operator == "DATE"
              ) {
                setDateObj.operator = oControl.getValue().operator;
                setDateObj.values = oControl.getValue().values;
              } else {
                var getDate = formatDateInput.calculateDateRanges(new Date());
                setDateObj.operator = oControl.getValue().operator;
                setDateObj.values = getDate[oControl.getValue().operator];
              }
              if (setDateObj.values.length > 1) {
                aFilters = new Filter({
                  path: oFilterGroupItem.getName(),
                  operator: FilterOperator.BT,
                  value1: formatDateInput.DateFormat(setDateObj.values[0]),
                  value2: formatDateInput.DateFormat(setDateObj.values[1]),
                });
              } else {
                aFilters = new Filter({
                  path: oFilterGroupItem.getName(),
                  operator: FilterOperator.EQ,
                  value1: formatDateInput.DateFormat(setDateObj.values[0]),
                });
              }
              aResult.push(aFilters);
            } else if (oControl.getSelectedKeys && oControl.getSelectedKeys()) {
              aSelectedKeys = oControl.getSelectedKeys();
              aSelectedKeys.map(function (sSelectedKey) {
                aFilters = new Filter({
                  path: oFilterGroupItem.getName(),
                  operator: FilterOperator.Contains,
                  value1: sSelectedKey,
                });
                aResult.push(aFilters);
              });
            }

            return aResult;
          }, []);
        console.log(aTableFilters);
        var TablePO = this.getView().byId("tablePO");
        TablePO.getBinding("items").filter(aTableFilters);
      },

      _onTableUpate: function (event) {
        var getlistTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getlistTitle.setText("Production List (" + count + ")");
      },
      onPOPress: function (oEvent) {
        var oModel = this.getView().getModel("ListPO");
        var oCell = oEvent.getSource().getBindingContext("ListPO");
        var CombinationOrder = oCell.getProperty("CombinationOrder");
        var PO = oCell.getProperty("ProductionOrder");
        var passPO = PO;
        // if (CombinationOrder !== "") {
        //   passPO = CombinationOrder;
        // } else {
        //   passPO = PO;
        // }
        var ComponentTemp = oModel
          .getProperty("/ProductionOrderListSet")
          .find(function (val) {
            return val.ProductionOrder === passPO;
          });

        // this.getOwnerComponent()
        //   .getModel("ListPOModel")
        //   .setProperty("/component", ComponentTemp, null, true);
        jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .put("ProductionOrderList", oModel.getProperty("/TempOrderListSet"));

        jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .put("ListPOModel", ComponentTemp);
        this.oRouter.navTo("RouteDetailPO", {
          PO: passPO,
          Plant: this._Plant,
          WorkCenter: oCell.getProperty("WorkCenter"),
          Date: this._SchedDate,
        });
      },
    });
  }
);
