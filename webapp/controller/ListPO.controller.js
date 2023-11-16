sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
  ],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, Filter, FilterOperator, JSONModel) {
    "use strict";

    return Controller.extend("zppe0021.controller.ListPO", {
      onInit: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.oRouter = this.getOwnerComponent().getRouter();
        var oModel = new JSONModel({
          ProductionOrderListSet: [],
          TempOrderListSet: [],
        });

        this.getView().setModel(oModel, "ListPO");
        this.oRouter
          .getRoute("RouteListPO")
          .attachPatternMatched(this._onProductMatched, this);
      },
      _onProductMatched: function (oEvent) {
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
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

        var oModel = this.getView().getModel("ListPO");
        var getFilter = [
          setDateFilter,
          new Filter("Plant", "EQ", this._Plant),
          new Filter("WorkCenter", "EQ", this._WorkCenter),
        ];

        var getOdata = this.fetchOdata(
          "ProductionOrderListSet",
          false,
          getFilter
          // this._getFilter
        );
        getOdata
          .then(
            function (data) {
              // console.log(data);
              console.log(data.results);
              var getCombine = [];
              var conpieObje = [...data.results];
              Object.entries(data.results).forEach(([key, value]) => {
                if (value.CombinationOrder !== "") {
                  getCombine.push(value.CombinationOrder);
                }
              });
              var uniqueArray = getCombine.filter(function (item, pos) {
                return getCombine.indexOf(item) == pos;
              });
              const filteredArray = conpieObje.filter(
                (obj) => !uniqueArray.includes(obj.ProductionOrder)
              );

              // Object.entries(getCombine).forEach(([key, value]) => {
              //   const indexToRemove = conpieObje.findIndex(
              //     (obj) => obj.ProductionOrder === value
              //   );

              //   if (indexToRemove !== -1) {
              //     // Use the splice() method to remove the element at the found index
              //     conpieObje.splice(indexToRemove, 1);
              //   }
              // });
              // console.log(conpieObje);
              oModel.setProperty("/TempOrderListSet", data.results);
              oModel.setProperty("/ProductionOrderListSet", filteredArray);

              this.getTable.setBusy(false);
              oModel.refresh(true);
            }.bind(this)
          )
          .catch(function (oError) {
            console.log(oError);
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
        this._oModel.removeData();
      },
      onSearch: function () {
        var filterrBar = this.getView().byId("filterbar");
        var aTableFilters = filterrBar
          .getFilterGroupItems()
          .reduce(function (aResult, oFilterGroupItem) {
            var oControl = oFilterGroupItem.getControl(),
              aSelectedKeys = oControl.getSelectedKeys(),
              aFilters = aSelectedKeys.map(function (sSelectedKey) {
                return new Filter({
                  path: oFilterGroupItem.getName(),
                  operator: FilterOperator.Contains,
                  value1: sSelectedKey,
                });
              });

            if (aSelectedKeys.length > 0) {
              aResult.push(
                new Filter({
                  filters: aFilters,
                  and: false,
                })
              );
            }

            return aResult;
          }, []);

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
          WorkCenter: this._WorkCenter,
          Date: this._SchedDate,
        });
      },
    });
  }
);
