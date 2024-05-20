sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "zppe0021/baseController/formatDateInput",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/ui/core/library"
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
    MessageBox,
    coreLibrary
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
          UserList: [],
          OrderType: [],
          Soucre: ""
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

        this._filterUser = Fragment.load({
          id: this.createId("filterUser"),
          name: "zppe0021.view.fragment.filterUser",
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


        this._clearFilterBar();
        this.refreshView(this.getFilter);
      },
      refreshView: async function (sFilter) {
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
              var getCombine = [];
              var getOrderStatus = [];
              var getUserID = [];
              var getShift = [];
              var getWorkCenter = [];
              var getOrderType = [];
              var conpieObj = [...data.results];
              console.log(conpieObj);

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
              const filteredArray = conpieObj.filter(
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
        // // var url = "/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/AttachmentContentSet(DocumentInfoRecordDocType='" + val.DocumentInfoRecordDocType + "',DocumentInfoRecordDocNumber='" + val.DocumentInfoRecordDocNumber + "',DocumentInfoRecordDocPart='" + val.DocumentInfoRecordDocPart + "',DocumentInfoRecordDocVersion='" + val.DocumentInfoRecordDocVersion + "',LogicalDocument='" + val.LogicalDocument + "',ArchiveDocumentID='" + val.ArchiveDocumentID + "',LinkedSAPObjectKey='" + val.LinkedSAPObjectKey + "',BusinessObjectTypeName='" + val.BusinessObjectTypeName + "')/$value";
        // // var getDoc = new Promise((resolve, reject) => {
        // var setFilter = [new Filter("DocumentInfoRecordDocNumber", "EQ", "18000000129")]
        // this._AttachModel = this.getOwnerComponent().getModel("API_CV_ATTACHMENT_SRV1");
        // this._AttachModel.read("/AttachmentContentSet?", {
        //   filters: setFilter,
        //   method: "GET",
        //   success: (oData) => {
        //     console.log(oData)
        //   },
        //   error: (oError) => {
        //     console.log(oError)
        //   },
        // });
        // // 17000000009
        // // ZM5
        // // "BusinessObjectType": "",
        // // "BusinessObjectTypeName": "OB08",
        // // "DocumentInfoRecordDocNumber": "18000000129",
        // // "DocumentInfoRecordDocPart": "000",
        // // "DocumentInfoRecordDocType": "ZOB",
        // // "DocumentInfoRecordDocVersion": "00",
        // // var urlParameter = {
        // //   LinkedSAPObjectKey: 'ID00833-00000',
        // //   BusinessObjectTypeName: 'MARA',
        // //   SemanticObject: '',
        // //   SAPObjectType: '',
        // //   SAPObjectNodeType: ''
        // // };
        // var urlParameter = {
        //   LinkedSAPObjectKey: 'ID00833-00000',
        //   // ArchiveDocumentID: '351FCAEE17761EEEB1C6D2A88D58C88A',
        //   BusinessObjectTypeName: 'MARA',
        //   // LogicalDocument: '351FCAEE17761EEEB1C6D2A88D58888A',
        //   HarmonizedDocumentType: '',
        //   SAPObjectType: '',
        //   SAPObjectNodeType: ''
        // };
        // var that = this;
        // var getAttach = new Promise((resolve, reject) => {
        //   that._AttachModel.callFunction("/GetAllOriginals", {
        //     method: "GET",
        //     urlParameters: urlParameter,
        //     success: function (oData, response) {
        //       console.log(oData.results)
        //       resolve(oData.results[0].__metadata.media_src);
        //     },
        //     error: function (req, status, oError) {
        //       console.log(oError)
        //       reject(oError);
        //     }
        //   });
        // });
        // console.log(await getAttach)
        // // var setFilter2 = [
        // //   new Filter("LogicalDocument", "EQ", "351FCAEE17761EEEB1C6D2A88D58888A"),
        // //   new Filter("ArchiveDocumentID", "EQ", "351FCAEE17761EEEB1C6D2A88D58C88A"),
        // //   new Filter("LinkedSAPObjectKey", "EQ", "ID00833-00000"),
        // //   new Filter("HarmonizedDocumentType", "EQ", "ZM5"),
        // // ];
        // // AttachmentHarmonizedOperationSet(LinkedSAPObjectKey='ID00833-00000',SAPObjectType='',LogicalDocument='351FCAEE17761EEEB1C6D2A88D58888A',ArchiveDocumentID='351FCAEE17761EEEB1C6D2A88D58C88A',HarmonizedDocumentType='ZM5')
        // // this._AttachModel.read("/AttachmentContentSet(DocumentInfoRecordDocType='ZM5',DocumentInfoRecordDocNumber='17000000009',DocumentInfoRecordDocPart='000',DocumentInfoRecordDocVersion='00',LogicalDocument='351FCAEE17761EEEB1C6D2A88D58888A',ArchiveDocumentID='351FCAEE17761EEEB1C6D2A88D58C88A',LinkedSAPObjectKey='ID00833-00000',BusinessObjectTypeName='MARA')", {
        // //   // filters: setFilter2,
        // //   method: "GET",
        // //   success: (oData, response) => {
        // //     console.log(oData);
        // //   },
        // //   error: (oError) => {
        // //     console.log(oError);
        // //   },
        // // });


        // // AttachmentHarmonizedOperationSet
        // // A_DocumentInfoRecordAttch(DocumentInfoRecordDocType='ZM5',DocumentInfoRecordDocNumber='17000000009',DocumentInfoRecordDocVersion='00',DocumentInfoRecordDocPart='000')/DocumentInfoRecordToAttachmentNavigation

        // // var pdfUrl = "https://vhpppds4ci.sap.psp.co.th:44300/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/AttachmentContentSet(DocumentInfoRecordDocType='ZM5',DocumentInfoRecordDocNumber='17000000009',DocumentInfoRecordDocVersion='00',DocumentInfoRecordDocPart='000',LogicalDocument='351FCAEE17761EEEB1C6D2A88D58888A',ArchiveDocumentID='351FCAEE17761EEEB1C6D2A88D58C88A',LinkedSAPObjectKey='ID00833-00000',BusinessObjectTypeName='MARA')/$value";
        // // var pdfUrl = "https://fiorids4.sap.psp.co.th/sap/opu/odata/sap/API_CV_ATTACHMENT_SRV/AttachmentHarmonizedOperationSet(LinkedSAPObjectKey='ID00833-00000',SAPObjectType='',LogicalDocument='351FCAEE17761EEEB1C6D2A88D58888A',ArchiveDocumentID='351FCAEE17761EEEB1C6D2A88D58C88A',HarmonizedDocumentType='ZM5')";
        // // window.open(pdfUrl, "_blank");
        // // console.log(pdfUrl)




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
      _clearFilterBar: function () {
        var oFilterBar = this.getView().byId("filterbar");
        var OrderStatus = this.getView().byId("OrderStatus");
        var DateInput = this.getView().byId("dynamic-range");
        var WorkCenter = this.getView().byId("WorkCenter");
        var UserID = this.getView().byId("UserID");
        var Shift = this.getView().byId("Shift");
        var OrderType = this.getView().byId("OrderType");
        OrderStatus.removeAllSelectedItems();
        DateInput.setValue(undefined);
        WorkCenter.removeAllSelectedItems();
        UserID.removeAllSelectedItems();
        Shift.removeAllSelectedItems();
        OrderType.removeAllSelectedItems();
        oFilterBar.fireSearch()
        // oFilterBar.clear();
      },
      _handleEditColumn: function(){
        this.oTable = this.getView().byId("tablePO");
        // this.oReadOnlyTemplate = this.oTable.removeItem(0);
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
        this._UserObject = "";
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
        oModel.setProperty("/UserList", setUser.results);
        oModel.set
        var oView = this.getView();
        if (setUser) {
          this._assignUser.then(
            function (oDialog) {
              this.oAssignUser = oDialog;
              var oDialogModel = new JSONModel({
                listItem: setUser.results,
                ProductionOrder: oCell.getProperty("ProductionOrder"),
              });
              // oDialog.setSubHeader(oCell.getProperty("ProductionOrder"))
              oView.addDependent(oDialog);

              // var POText = Fragment.byId(
              //   this.createId("assignDialog"),
              //   "POText"
              // );
              // console.log(oSelectedItem)
              // POText.setText(oCell.getProperty("ProductionOrder"));


              oDialog.setModel(oDialogModel, "dialog");
              // console.log(oDialog.getModel("dialog"));
              // // this._UpdateTable(0, newBatch);
              oDialog.open();
              oDialog.getModel("dialog").refresh(true);
            }.bind(this)
          );
        }
      },
      _onUserHelpSearch: function (oEvent) {
        var sValue = oEvent.getParameter("value");
        var oFilter = [
          new Filter("UserID", FilterOperator.Contains, sValue),
          new Filter("UserDesc", FilterOperator.Contains, sValue),
        ];

        // MaterialFilter.push(new sap.ui.model.Filter(oFilter, false));

        // var userTable = Fragment.byId(
        //   this.createId("assignDialog"),
        //   "_Usertable"
        // );
        // var oBinding = userTable.getBinding("items");
        // oFilter = new sap.ui.model.Filter(oFilter, false);
        // oBinding.filter([oFilter]);
        var filterSearch = [new sap.ui.model.Filter(oFilter, false)];
        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(filterSearch, true);
      },
      _onValueHelpClose: function (oEvent) {
        // var oSelectedItem = oEvent.getParameter("selectedItem");

        var oSelectedItem = oEvent.getParameter("selectedContexts");
        var getObject ="";
        if(oSelectedItem){
          getObject =oSelectedItem[0].getObject()
          var userInput = Fragment.byId(
            this.createId("assignDialog"),
            "UserIuput"
          );
          // console.log(oSelectedItem)
          userInput.setValue(getObject.UserID);
        }
        // this._UserObject = oSelectedItem;
        oEvent.getSource().getBinding("items").filter([]);

        if (!oSelectedItem) {
          return;
        }

      },
      _onSaveAssignUser: async function (oEvent) {
        var UserIuput = Fragment.byId(
          this.createId("assignDialog"),
          "UserIuput"
        );

        var getPoOrder = this.oAssignUser
          .getModel("dialog")
          .getProperty("/ProductionOrder");

        console.log(getPoOrder);
        console.log(UserIuput.getValue());
        // var getSelect = userTable
        //   .getSelectedItem()
        //   .getBindingContext("dialog")
        //   .getObject();

        // var oModel = this.getView().getModel("UserList");
        // console.log(oModel)
        // this._UserObject.ProductionOrder = getPoOrder;
        var setObj = { "UserID": UserIuput.getValue(), "ProductionOrder": getPoOrder }
        console.log(setObj)

        // console.log(setObj)
        // getSelect.ProductionOrder = getPoOrder;
        var result = await this.createOdata("GetUserSet", setObj);
        if (result.severity === "success") {
          this.refreshView(this.getFilter);
          MessageBox.information(result.message);
          this.oAssignUser.close();
        } else {
          MessageBox.error(result.message);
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
      _onHelpRequestUser: function (oEvent) {
        // this._PlantDialog.then(function (oDialog) {
        //   oDialog
        //     .getBinding("items")
        //     .filter([
        //       new Filter("Plant", FilterOperator.Contains, sInputValue),
        //     ]);
        //   oDialog.open(sInputValue);
        // });
        var sInputValue = oEvent.getSource().getValue();
        this._filterUser.then(function (oDialog) {
          oDialog.open(sInputValue);
        });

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
      _getColorByState: function (oItem) {
        switch (oItem.getState()) {
          case "Error": return coreLibrary.IconColor.Negative;
          case "Warning": return coreLibrary.IconColor.Critical;
          case "Success": return coreLibrary.IconColor.Positive;
        }
      },
      ProcessIcon: function (sStatus) {
        if (sStatus) {
          if (sStatus === "Pending") {
            return "sap-icon://warning2";
          } else if (sStatus === "New") {
            return "sap-icon://add-document";
          } else if (sStatus === "Approved") {
            return "sap-icon://message-success";
          }
        } else {
          return "sap-icon://add-document";
        }
      },
      ProcessStatus: function (sStatus) {
        if (sStatus) {
          if (sStatus === "Pending") {
            return "Warning";
          } else if (sStatus === "New") {
            return "Information";
          } else if (sStatus === "Approved") {
            return "Success";
          }
        } else {
          return "Information";
        }
      },
      ProcessPress: function (oEvent) {
        var oItem = oEvent.getSource(),
          aCustomData = oItem.getCustomData(),
          sTitle = aCustomData[0].getValue(),
          sIcon = aCustomData[1].getValue();
        // sSubTitle = aCustomData[2].getValue();
        // sDescription = aCustomData[3].getValue();
        var oPopover = new sap.m.Popover({
          title: oItem.getTitle(),
          initialFocus: "Message",
          placement: "Bottom",
          content: [
            new sap.m.HBox({
              items: [
                new sap.ui.core.Icon({
                  src: sIcon,
                  color: this._getColorByState(oItem)
                }).addStyleClass("sapUiSmallMarginBegin sapUiSmallMarginEnd"),
                new sap.m.FlexBox({
                  width: "100%",
                  renderType: "Bare",
                  direction: "Column",
                  items: [new sap.m.Label({
                    text: "Status"
                  }), new sap.m.Title({
                    level: coreLibrary.TitleLevel.H1,
                    text: sTitle
                  })
                    // , new sap.m.Text({
                    //   text: sSubTitle
                    // }).addStyleClass("sapUiSmallMarginBottom sapUiSmallMarginTop"),
                    // new sap.m.Text({
                    //   text: sDescription
                    // })
                  ]
                })
              ]
            }).addStyleClass("sapUiTinyMargin")
          ],
          footer: [
            new sap.m.Toolbar({
              content: [
                new sap.m.ToolbarSpacer(),
                new sap.m.Button({
                  text: "Close",
                  press: function () {
                    oPopover.close();
                  }
                })]
            })
          ]
        });

        oPopover.openBy(oEvent.getParameter("item"));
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
