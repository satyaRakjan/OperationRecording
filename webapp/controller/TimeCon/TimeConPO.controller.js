sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/Label",
    "sap/m/Input",
    "sap/ui/layout/form/FormContainer",
    "sap/ui/layout/form/FormElement",
    "sap/ui/core/Fragment",
    "zppe0021/controller/TimeCon/component/TimeConForm",
    "sap/ui/model/Sorter",
    "sap/ui/core/library",
    "sap/ui/core/message/Message",
    "sap/m/MessageBox",
    "zppe0021/baseController/formatDateInput",
    "sap/ui/layout/GridData",
    "sap/ui/core/date/UI5Date",
    "sap/ui/model/odata/ODataUtils",
    "zppe0021/baseController/formatValue",
  ],
  function (
    BaseController,
    JSONModel,
    Filter,
    FilterOperator,
    Label,
    Input,
    FormContainer,
    FormElement,
    Fragment,
    TimeConForm,
    Sorter,
    library,
    Message,
    MessageBox,
    formatDateInput,
    GridData,
    UI5Date,
    ODataUtils,
    customFormat
  ) {
    "use strict";

    var MessageType = library.MessageType;
    var oLocalStorage = jQuery.sap.storage(jQuery.sap.storage.Type.local);

    return BaseController.extend("zppe0021.controller.TimeCon.TimeConPO", {
      formatter: customFormat,
      onInit() {
        this.oRouter = this.getOwnerComponent().getRouter();

        // var oMessageManager = sap.ui.getCore().getMessageManager();
        var oModel = new JSONModel({
          PO: "",
          TimeCon: "",
          ComponentList: [],
          ComponentTemp: [],
          ProductCodeList: [],
          messageNoti: [],
          WorkCenterList: [],
          FractionList: [],
        });
        this.getView().setModel(oModel, "TimeConPO");
        this.oRouter
          .getRoute("RouteTimeConPO")
          .attachPatternMatched(this._onProductMatched, this);

        var oView = this.getView();
        this._MessageNoti = Fragment.load({
          id: this.createId("MessageNoti"),
          name: "zppe0021.view.fragment.MessageNoti",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._BatchDialog = Fragment.load({
          id: this.createId("BatchDialog"),
          name: "zppe0021.view.fragment.batchDialog",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._addBatchDialog = Fragment.load({
          id: this.createId("addBatchDialog"),
          name: "zppe0021.view.fragment.addBatch",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._PostDateDialog = Fragment.load({
          id: this.createId("PostingDateDialog"),
          name: "zppe0021.view.fragment.PostingDate",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });

        this._SelectWorkCenter = Fragment.load({
          id: this.createId("filterWorkCenter"),
          name: "zppe0021.view.fragment.selectWorkCenter",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });


        this._FractionDialog = Fragment.load({
          id: this.createId("FractionDialog"),
          name: "zppe0021.view.fragment.FractionHelp",
          controller: this,
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      },

      _onProductMatched: function (oEvent) {
        this._POId = oEvent.getParameter("arguments").PO;
        this._Plant = oEvent.getParameter("arguments").Plant;
        this._Operation = oEvent.getParameter("arguments").PC;
        this._WorkCenter = oEvent.getParameter("arguments").WorkCenter;
        this._SchedDate = oEvent.getParameter("arguments").Date;
        this._Combine = oEvent.getParameter("arguments").Combine;
        this._ListPO = oLocalStorage.get("ListPOModel");
        this._PassDB = oLocalStorage.get("ObjModel");
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");

        if (this._Combine !== " ") {
          this._currentPO = oEvent.getParameter("arguments").Combine;
        } else {
          this._currentPO = oEvent.getParameter("arguments").PO;
        }


        this._TempModel = oLocalStorage.get("TempModel").TimeCon;

        this._onClearMsg();
        this._reFetchOrder();
      },
      _reFetchOrder: async function () {
        var oModel = this.getView().getModel("TimeConPO");
        oModel.setProperty("/PoModel", this._ListPO);
        var setFilter = [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("ProductionOrder", "EQ", this._POId),
        ];

        if (this._Combine !== " ") {
          setFilter.push(new Filter("ProductionOrder", "EQ", this._Combine))
        }
        var getOdata = this.fetchOdata(
          "ProductionOrderListSet",
          setFilter
        );
        var that = this;
        getOdata
          .then(
            function (data) {

              var getData = data.Data.results;
              if (getData.length > 0) {
                var curentOrderObject = getData.find(item => item.ProductionOrder === that._currentPO);
                var OriginObject = getData.find(item => item.ProductionOrder === that._POId);
                if (curentOrderObject) {
                  that._ListPO = curentOrderObject;
                }
                if (OriginObject) {
                  oModel.setProperty("/PoModel", OriginObject);
                }

              }
              that._refreshView();

            }.bind(this)
          )
          .catch(function (oError) {

            that._refreshView();

          });




      },
      _refreshView: function () {
        this._oModel = this.getOwnerComponent().getModel("ZPPE002_Product");
        this.getTable = this.getView().byId("tableTimeConPO");
        this.getTable.removeSelections();
        this.getTable.setBusy(true);
        this.BtnAdd = this.getView().byId("AddBatchBtn");
        this.BtnAdd.setBusy(true);

        this.getTable.setMode("MultiSelect");

        var EditBtn = this.getView().byId("EditBtn"),
          DeleteBtn = this.getView().byId("DeleteBtn")
        EditBtn.setVisible(false);
        DeleteBtn.setVisible(true);

        var oModel = this.getView().getModel("TimeConPO");
        var oFilter = [
          new Filter("Order", "EQ", this._currentPO),
          new Filter("Operation", "EQ", this._PassDB.Operation),
          // new Filter("ItemNo", "EQ", "0001"),
        ];
        oModel.setProperty("/ComponentList", []);
        oModel.setProperty("/ComponentTemp", this._TempModel);
        oModel.setProperty("/PO", this._currentPO);
        oModel.setProperty("/POInfo", this._ListPO);
        oModel.setProperty("/TimeCon", this._PassDB);
        var getOdata = this.fetchOdata("ConfirmationListSet", oFilter);

        var getFraction = this.fetchOdata("FractionHelpSet", [
        ]);

        var getWorkCenterList = this.fetchOdata("WorkCenterInitSet", [
          new Filter("Plant", "EQ", this._Plant),
          new Filter("Responsible", "EQ", this._ListPO.Responsible),

        ]);

        var that = this;

        getOdata
          .then(
            function (data) {
              var oDataCopie = [...data.Data.results];


              this.getTable.setBusy(false);
              var ComponentTemp = oModel.getProperty("/ComponentTemp");
              var Order = this._POId,
                Operation = this._PassDB.Operation,
                filterTemp = ComponentTemp.filter(function (component) {
                  return (
                    component.Order === Order &&
                    component.Operation === Operation
                  );
                });
              var addTempToDataCopie = [...oDataCopie].concat([...filterTemp]);
              oModel.setProperty("/ComponentList", addTempToDataCopie);
              that.BtnAdd.setBusy(false);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);
            console.error(oError);
          });


        getFraction
          .then(
            function (data) {
              var oDataCopie = [...data.Data.results];

              oModel.setProperty("/FractionList", oDataCopie);
              var TableFilterStroage = Fragment.byId(
                this.createId("FractionDialog"),
                "FractionDialog"
              );
              TableFilterStroage.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);

          });



        getWorkCenterList
          .then(
            function (data) {
              var oDataCopie = [...data.Data.results];

              oModel.setProperty("/WorkCenterList", oDataCopie);
              var TableFilterStroage = Fragment.byId(
                this.createId("filterWorkCenter"),
                "WorkCenterDialog"
              );
              TableFilterStroage.setModel(oModel);
            }.bind(this)
          )
          .catch(function (oError) {
            MessageBox.error(oError);

          });
      },

      getBatchStatus: async function (sItemNo, sType) {
        const oFilter = [
          new Filter("Order", "EQ", this._currentPO),
          new Filter("Operation", "EQ", this._PassDB.Operation),


        ];
        if (sType === true) {

        } else {
          oFilter.push(new Filter("ItemNo", "EQ", sItemNo));
        }

        //110000003794
        try {
          const getItemBatch = await this.fetchOdata("ConfirmationListSet", oFilter);
          console.log(getItemBatch.Data)
          return getItemBatch.Data;
        } catch (err) {
          console.error('Error:', err);
          return { results: [] }; // Return an empty array if there's an error
        }

      },
      fetchOdata: function (EntityName, oFilter) {
        var that = this;
        return new Promise(function (resolve, reject) {
          that._oModel.read("/" + EntityName + "?", {
            filters: oFilter,
            method: "GET",
            success: (oData) => {
              var result = { Filter: oFilter, Data: oData };
              resolve(result);
            },
            error: (oError) => {
              MessageBox.error(oError);
              console.error(oError);
              reject(oError);
            },
          });
        });
      },
      createOdata: function (EntityName, oVal, oType) {
        var that = this;
        var msgList = [];
        var msg;


        if (oType === "Post") {
          oVal["ConfirmationItem"].forEach(function (sObj, index) {
            delete sObj.EditState;
            delete sObj.temp;
          })
          msg = "โพสต์";

          return new Promise(function (resolve, reject) {
            that._oModel.create("/" + EntityName, oVal, {
              success: (oData, respon) => {

                oData.ConfirmationItem.results.forEach((item) => {
                  var message = {
                    title: "ItemNo: " + item.ItemNo,
                    subtitle: "",
                    type: MessageType.Success,
                    message: msg + " สำเร็จ",
                    description: " ItemNo: " + item.ItemNo + msg + " สำเร็จ",
                    key: item.Order + item.Operation + item.ItemNo
                  };
                  msgList.push(message);
                });
                resolve(msgList);
              },
              error: (oError) => {

                reject(
                  new Message({
                    message: "Error ",
                    type: MessageType.Error,
                    description: msg + " ไม่สำเร็จ",
                  })
                );
              },
            });
          });
        } else if (oType === "Delete") {
          msg = "ลบ";

          // var getObj = oVal["ConfirmationItem"][0];
          // 
          // var key = {
          //   Order:
          //     Operation: oVal.ItemNo,
          //   ItemNo: oVal.ItemNo
          // }


          return new Promise(function (resolve, reject) {
            that._oModel.remove("/" + EntityName, {
              method: "DELETE",
              success: (oData, respon) => {

                // oData.ConfirmationItem.results.forEach((item) => {
                var message = {
                  title: "ItemNo: " + oVal.ItemNo,
                  subtitle: "",
                  type: MessageType.Success,
                  message: msg + " สำเร็จ",
                  description: " ItemNo: " + oVal.ItemNo + msg + " สำเร็จ",
                  // key: oVal.Order + oVal.Operation + oVal.ItemNo
                };

                msgList.push(message);
                // });
                resolve(msgList);
              },
              error: (oError) => {

                reject(
                  new Message({
                    message: "Error ",
                    type: MessageType.Error,
                    description: msg + " ไม่สำเร็จ",
                  })
                );
              },
            });
          });
        }


      },

      _onClearMsg: function (event) {
        var oModel = this.getView().getModel("TimeConPO");
        oModel.setProperty("/messageNoti", []);
        oModel.refresh(true);
      },
      _handleAdd: function (oEvent) {
        var oModel = this.getView().getModel("TimeConPO");
        var getProductDate = oModel.getProperty("/PoModel/ScheduledDate");
        // this._PassDB.Confirm
        var setoBJ = {
          Order: this._PassDB.Order,
          Operation: this._PassDB.Operation,
          ItemNo: this.generateRunningItemNo(),
          Plant: this._Plant,
          WorkCenter: this._WorkCenter,
          ActWorkCenter: this._WorkCenter,
          Confirmation: "0000000000",
          OrderType: "",
          MRPController: "",
          ExeStartDate: this.JSFormatDate(getProductDate),
          ExeStartTime: this._formatTime("00:00:00"),
          ExeEndDate: "0000-00-00",
          ExeEndTime: this._formatTime("00:00:00"),
          BreakTime: "0",
          BreakTimeUnit: "MIN",
          PostingDate: "0000-00-00",
          PlanConf: this._PassDB.PlanConfirm,
          ActConf: "0.000",
          Cancelled: false,
          CancelConfirm: false,
          EmpPSP: 0,
          EmpOut: 0,
          temp: true,
          ProductQty: 0,
          ResidueQty: 0,
          SolventTemp: 0,
          LowerTemp: 0,
          UpperTemp: 0,
          Pressure: 0,
          Fraction: ""
        };
        var batchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );

        var getFormat = this._setFormatForm(setoBJ, "addNew");

        var oDialogModel = new JSONModel(setoBJ);

        batchForm.removeAllFormContainers();
        var fContainer;
        Object.entries(getFormat).forEach(([key, val]) => {
          if (val.header == false) {
            fContainer = new FormContainer({
              formElements: val.element,
            });
          } else {
            fContainer = new FormContainer({
              title: val.header,
              formElements: val.element,
            });
          }

          batchForm.addFormContainer(fContainer);
        });
        this._addBatchDialog.then(
          function (oDialog) {
            this.oBatchDialog = oDialog;
            oDialog.setModel(oDialogModel);
            oDialog.open();
          }.bind(this)
        );
      },
      _onAddNewBatch: function (event) {
        var AddbatchForm = Fragment.byId(
          this.createId("addBatchDialog"),
          "addBatchForm"
        );
        this._checkValidate(AddbatchForm, "New");
      },
      _onSaveBatchchange: function (event) {
        // this.getView().getModel("TimeConPO").refresh(true);
        // this.oBatchDialog.close();
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        this._checkValidate(batchForm, "Edit");
      },
      _checkValidate: function (sForm, sType) {
        var batchDialogModel = this.oBatchDialog.getModel();
        var BatchObj = batchDialogModel.getObject("/");
        BatchObj.BreakTime = parseFloat(BatchObj.BreakTime);

        var oModel = this.getView().getModel("TimeConPO");
        var ComponentList = oModel.getProperty("/ComponentList");
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var checkValidate = [];
        var StartDate = this._FormElement(sForm, 1, 0);
        var StartTime = this._FormElement(sForm, 1, 1);
        var EndDate = this._FormElement(sForm, 2, 0);
        var EndTime = this._FormElement(sForm, 2, 1);
        var BreakTime = this._FormElement(sForm, 2, 2);
        var setStartDate;
        var setEndDate;

        if (BatchObj.StartDate === "") {
          StartDate.setValueState("Error");
          StartDate.setValueStateText("โปรดระบุ Start Date");
          checkValidate.push(false);
        } else {
          StartDate.setValueState("None");
          checkValidate.push(true);
        }

        if (BatchObj.ExeStartTime === null) {
          StartTime.setValueState("Error");
          StartTime.setValueStateText("โปรดระบุ Start Time");
          checkValidate.push(false);
        } else {
          setStartDate = new Date(BatchObj.ExeStartDate);
          setStartDate.setMilliseconds(BatchObj.ExeStartTime.ms);

          StartTime.setValueState("None");
          checkValidate.push(true);
        }

        if (BatchObj.EndDate === "") {
          EndDate.setValueState("Error");
          EndDate.setValueStateText("โปรดระบุ End Date");
          checkValidate.push(false);
        } else {
          EndDate.setValueState("None");
          checkValidate.push(true);
        }

        if (BatchObj.ExeEndTime === null) {
          EndTime.setValueState("Error");
          EndTime.setValueStateText("โปรดระบุ Start Time");
          checkValidate.push(false);
        } else {
          setEndDate = new Date(BatchObj.ExeEndDate);
          setEndDate.setMilliseconds(BatchObj.ExeEndTime.ms);
        }





        var allTrue = checkValidate.every(function (value) {
          return value === true;
        });
        if (allTrue) {
          if (sType === "Edit") {
            var getPath = this.oBatchDialog.getModel("Path");
            var oModel = this.getView().getModel("TimeConPO");
            BatchObj["EditState"] = true;

            oModel.setProperty(getPath, BatchObj);
          } else if (sType === "New") {
            ComponentList.push(BatchObj);
            this._TempModel.push(BatchObj)
            // ComponentTemp.push(BatchObj);
            this._UpdateTemp(this._TempModel);
          }

          oModel.refresh(true);
          this.oBatchDialog.close();
        }
      },
      _FormElement: function (SForm, sIndex1, sIndex2) {

        // 
        var feildElement = SForm.getAggregation("formContainers")
        [sIndex1].getAggregation("formElements")
        [sIndex2].getAggregation("fields")[0];
        return feildElement;
      },
      _onCancelBatchchange: function (sEvent) {
        this.oBatchDialog.close();
      },
      _onCancelAdd: function (event) {
        this.oBatchDialog.close();
      },
      JSFormatDate: function (sDate) {
        var year = sDate.substring(0, 4);
        var month = sDate.substring(4, 6);
        var day = sDate.substring(6, 8);

        return `${year}-${month}-${day}`;
      },
      generateRunningItemNo: function () {
        var highestItemNo = 0;
        var oModel = this.getView().getModel("TimeConPO");
        var getListItem = oModel.getProperty("/ComponentList");
        // var filteredMaterial = getListItem.filter(
        //   (item) => item.Material === oMaterial
        // );
        getListItem.forEach(function (obj) {
          var itemNo = parseInt(obj.ItemNo, 10);
          if (!isNaN(itemNo) && itemNo > highestItemNo) {
            highestItemNo = itemNo;
          }
        });

        var runningItemNo = (highestItemNo + 1).toString().padStart(5, "0");

        // this.oBatchDialog.getModel().setProperty("/ItemNo", runningItemNo);
        return runningItemNo;
      },
      highlightFormatter: function (sGI, GI_CANCEL, CancelConfirm, sTemp) {
        if (sTemp == true) {
          return sap.ui.core.MessageType.Information;
        } else {
          if (sGI === "0000000000" || sGI.length === 0) {
            if (GI_CANCEL === false && CancelConfirm === false) {
              return sap.ui.core.MessageType.Warning;

            } else {
              return sap.ui.core.MessageType.Error;
            }
          } else {
            if (GI_CANCEL === true && CancelConfirm === false) {
              return sap.ui.core.MessageType.Warning;
            } else if (GI_CANCEL === true && CancelConfirm === true) {
              return sap.ui.core.MessageType.Error;
            } else if (GI_CANCEL === false && CancelConfirm === false) {
              return sap.ui.core.MessageType.Success;
            }
          }


        }


      },
      visibleCancel: function (sGI, GI_CANCEL, CancelConfirm) {
        if (sGI === "0000000000" || sGI.length === 0) {
          return false;
        } else {
          if (GI_CANCEL == false && CancelConfirm == false) {
            return true;
          } else if (GI_CANCEL == true && CancelConfirm == false) {
            return false;
          } else if (GI_CANCEL == true && CancelConfirm == true) {
            return false;
          }
          // return true;
        }
      },

      statusFormatter: function (sGI, GI_CANCEL, CancelConfirm, sTemp, sEdit) {

        if (sTemp === true) {
          return "New";
        } else {
          if (sEdit || sEdit === true) {
            return "Edited";
          } else {
            if (sGI === "0000000000" || sGI.length === 0) {
              if (GI_CANCEL === false && CancelConfirm === false) {
                return "Pending";

              } else {
                return "Reject";

              }
            } else {
              if (GI_CANCEL === true && CancelConfirm === false) {
                return "Pending Cancel";
              } else if (GI_CANCEL === true && CancelConfirm === true) {
                return "Cancel";
              } else if (GI_CANCEL === false && CancelConfirm === false) {
                return "Approved";
              }
            }

          }
        }
      },

      _formatTime: function (sEvent) {

        // Split the time string into hours, minutes, and seconds
        const [hours, minutes, seconds] = sEvent.split(":").map(Number);

        // Calculate the numeric representation (milliseconds since midnight)
        const numericValue = (hours * 3600 + minutes * 60 + seconds) * 1000;

        // Construct the Edm.Time object
        const edmTime = {
          ms: numericValue,
          __edmType: "Edm.Time",
        };

        return edmTime;
      },
      _formatProcessTime: function (
        sStartDate,
        sStartTime,
        sEndDate,
        sEndTime,
        BreakTime
      ) {


        if (sStartDate && sEndDate && sStartTime && sEndTime) {
          var getStartDate = this._convertDate(sStartDate);
          var getStarTime = this._convertTime(sStartTime);
          var getEndDate = this._convertDate(sEndDate);
          var getEndTime = this._convertTime(sEndTime);
          var fullSDate = new Date(
            getStartDate.year,
            getStartDate.month,
            getStartDate.day,
            getStarTime.hours,
            getStarTime.minutes,
            getStarTime.seconds
          );


          var fullEDate = new Date(
            getEndDate.year,
            getEndDate.month,
            getEndDate.day,
            getEndTime.hours,
            getEndTime.minutes,
            getEndTime.seconds
          );
          if (isNaN(BreakTime)) {
            BreakTime = 0;
          }
          var getBreak = BreakTime * 60000;


          if (sEndDate === "0000-00-00") {
            return "No enter End Date";
          } else {
            if (this.isValidDateString(fullSDate) === true && this.isValidDateString(fullEDate) === true) {
              var timeDifferenceMs = new Date(fullEDate) - new Date(fullSDate) - getBreak;
              var hours = Math.floor(timeDifferenceMs / (1000 * 60 * 60));
              var minutes = Math.floor(
                (timeDifferenceMs % (1000 * 60 * 60)) / (1000 * 60)
              );

              return hours + " H, " + minutes + " MIN ";
            } else {
              return 0;
            }
          }


        } else {
          return 0;
        }
      },
      isValidDateString: function (dateString) {
        // Attempt to parse the date string into a Date object
        const date = new Date(dateString);

        // Check if the date is valid
        return date instanceof Date && !isNaN(date);
      },
      _convertDate: function (oDate) {
        const dateParts = oDate.split("-").map(Number);
        const year = dateParts[0];
        const month = dateParts[1] - 1; // Month is 0-indexed
        const day = dateParts[2];
        return { day: day, month: month, year: year };
      },
      _convertTime: function (oTime) {
        if (oTime) {
          const milliseconds = oTime.ms;
          const hours = Math.floor(milliseconds / 3600000);
          const minutes = Math.floor((milliseconds % 3600000) / 60000);
          const seconds = Math.floor((milliseconds % 60000) / 1000);
          return { hours: hours, minutes: minutes, seconds: seconds };
        }

      },



      onChange: function (oEvent) {
        var batchDialogModel;
        if (this.oBatchDialog) {
          batchDialogModel = this.oBatchDialog.getModel();
        } else if (this.oAddBatchDialog) {
          batchDialogModel = this.oAddBatchDialog.getModel();
        }
        var sNewValue = parseFloat(oEvent.getParameter("value"));
        batchDialogModel.setProperty("/BreakTime", sNewValue);
      },

      _onTableUpate: function (event) {
        var getPageTitle = this.getView().byId("listTitle");
        //reason
        //actual
        const count = event.getParameter("total");
        getPageTitle.setText("Processing Time(" + count + ")");
      },
      onSelectionChange: async function (oEvent) {
        let oTable;
        if (oEvent.getSource && oEvent.getSource()) {
          oTable = oEvent.getSource();
        } else {
          oTable = oEvent;
        }
        var aSelectedItems = oTable.getSelectedItems();
        let getObject, BatchStatus;
        let that = this;
        // copieObject.Confirmation === "0000000000" ||
        // copieObject.Confirmation.length === 0

        aSelectedItems.forEach(async function (oSelectedItem) {
          var oContext = oSelectedItem.getBindingContext("TimeConPO");
          getObject = oContext.getObject();
          if (getObject.temp === true) {
            getObject = getObject;
          } else {
            BatchStatus = await that.getBatchStatus(getObject.ItemNo, false);
            if (BatchStatus.results.length > 0) {
              getObject = BatchStatus.results[0];
              console.log(BatchStatus.results[0])
            } else {
              getObject = getObject;
            }
          }
          // var getApprove = oContext.getProperty("Confirmation");
          // var getCancel = oContext.getProperty("Cancelled");
          if (getObject.Confirmation === "0000000000" || getObject.Confirmation.length === 0) {
            if (getObject.Cancelled === true) {
              oSelectedItem.setSelected(false);
            }
          } else {
            oSelectedItem.setSelected(false);


          }
        });
      },
      _handlePost: function (oEvent) {
        var oModel = this.getView().getModel("TimeConPO");
        var tableTimeConPO = this.getView().byId("tableTimeConPO");
        var getProductDate = oModel.getProperty("/PoModel/ScheduledDate");

        // var getDate = tableTimeConPO.getItems()[0].getBindingContext("TimeConPO").getObject().ExeStartDate;
        const year = parseInt(getProductDate.substring(0, 4), 10);
        const month = parseInt(getProductDate.substring(4, 6), 10) - 1; // Month is 0-indexed
        const day = parseInt(getProductDate.substring(6, 8), 10);

        // Create a new Date object
        const getDate = new Date(year, month, day);

        if (tableTimeConPO.getSelectedItems().length === 0) {
          MessageBox.error("กรุณาเลือกรายการก่อน Send");
        } else {
          // var parts = getDate.split("-");
          // var newDate = new Date(parts[0], parts[1] - 1, parts[2]);

          var getTableMode = tableTimeConPO.getMode();
          this._PostDateDialog.then(
            function (oDialog) {
              Fragment.byId(
                this.createId("PostingDateDialog"),
                "PostingDate"
              ).setDateValue(getDate);
              this.oBatchDialog = oDialog;
              oDialog.open();
            }.bind(this)
          );
        }



        // if (getTableMode == "MultiSelect") {
        //   this._handleUpdateOdata("Cancel");
        // } else {

        // }
      },
      _ConfirmPostDate: function (oEvent) {
        this.oBatchDialog.close();
        this._handleUpdateOdata("Post");
      },
      _onCancelPost: function (event) {
        this.oBatchDialog.close();
      },
      _handleUpdateOdata: async function (sType) {
        var tableTimeConPO = this.getView().byId("tableTimeConPO");
        await this.onSelectionChange(tableTimeConPO);
        // var aSelectedItems = tableTimeConPO.getItems();
        var aSelectedItems = tableTimeConPO.getSelectedItems();

        if (sType === "Cancel") {
          var getCancel = tableTimeConPO.getSelectedItems();
          getCancel.forEach(function (oSelectedItem, index) {
            var oContext = oSelectedItem.getBindingContext("TimeConPO");
            var oSelectedObject = oContext.getObject();
            // oSelectedObject["Cancelled"] = true;
            if (
              oSelectedObject.Confirmation !== "0000000000" ||
              oSelectedObject.Confirmation !== ""
            ) {
              oSelectedObject["Cancelled"] = true;
            }
          });
        }
        var PostDate = Fragment.byId(
          this.createId("PostingDateDialog"),
          "PostingDate"
        ).getDateValue();
        var oModel = this.getView().getModel("TimeConPO");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oMessage;
        var ComponentTemp = oModel.getProperty("/ComponentTemp");
        var that = this;
        var postlist = [];
        // var errorList = [];
        aSelectedItems.forEach(async function (oSelectedItem, index) {
          var oContext = oSelectedItem.getBindingContext("TimeConPO");
          var oSelectedObject = oContext.getObject();
          var copieObject = {
            ...oSelectedObject,
          };
          copieObject.BreakTime = copieObject.BreakTime.toString();
          copieObject.EmpPSP = copieObject.EmpPSP.toString();
          copieObject.EmpOut = copieObject.EmpOut.toString();
          copieObject.ProductQty = copieObject.ProductQty.toString();
          copieObject.ResidueQty = copieObject.ResidueQty.toString();
          copieObject.SolventTemp = copieObject.SolventTemp.toString();
          copieObject.LowerTemp = copieObject.LowerTemp.toString();
          copieObject.UpperTemp = copieObject.UpperTemp.toString();
          copieObject.Pressure = copieObject.Pressure.toString();

          if (sType === "Post") {
            if (
              copieObject.Confirmation === "0000000000" ||
              copieObject.Confirmation.length === 0
            ) {
              copieObject.PostingDate = formatDateInput.DateFormat2(PostDate);
            }
            var setStartDate = new Date(copieObject.ExeStartDate + "T00:00:00");
            var StartdateTime = new Date(setStartDate.getTime() + copieObject.ExeStartTime.ms);



            var setEndDate = new Date(copieObject.ExeEndDate + "T00:00:00");
            var EnddateTime = new Date(setEndDate.getTime() + copieObject.ExeEndTime.ms);

            if (StartdateTime.getTime() == EnddateTime.getTime()) {
              oMessage = {
                title: "รายการ: ItemNo " + oSelectedObject.ItemNo,
                subtitle: "",
                type: MessageType.Warning,
                message: "Start Date/Time และ Finished Date/Time ไม่ควรเท่ากัน",
                description: "",
              };
              getNotis.push(oMessage);

            } else if (EnddateTime.getTime() < StartdateTime.getTime()) {

              oMessage = {
                title: "รายการ: ItemNo " + oSelectedObject.ItemNo,
                subtitle: "",
                type: MessageType.Warning,
                message: "Finished Date/Time ไม่ควรน้อยกว่า Start Date/Time",
                description: "",
              };
              getNotis.push(oMessage);
              // EndTime.setValueState("Error");
              // EndTime.setValueStateText(
              //   "Finished Date/Time ไม่ควรน้อยกว่า Start Date/Time"
              // );
              // checkValidate.push(false);
            } else {
              var currentDateTime = new Date().getTime();

              if (StartdateTime.getTime() > currentDateTime) {
                oMessage = {
                  title: "รายการ: ItemNo " + oSelectedObject.ItemNo,
                  subtitle: "",
                  type: MessageType.Warning,
                  message: "ห้ามระบุ Start Date/Time มากกว่า Date/Time ปัจจุบัน",
                  description: "",
                };
                getNotis.push(oMessage);

              } else if (EnddateTime.getTime() > currentDateTime) {
                oMessage = {
                  title: "รายการ: ItemNo " + oSelectedObject.ItemNo,
                  subtitle: "",
                  type: MessageType.Warning,
                  message: "ห้ามระบุ End Date/Time มากกว่า Date/Time ปัจจุบัน",
                  description: "",
                };
                getNotis.push(oMessage);

              } else if (!isNaN(setEndDate) === false) {
                postlist.push(
                  that.doMessageboxAction("ExeStartDate", copieObject, oSelectedObject)
                );
              } else {

                if (parseInt(...copieObject.EmpOut).length > 3) {
                  oMessage = {
                    title: "รายการ: ItemNo " + oSelectedObject.ItemNo,
                    subtitle: "",
                    type: MessageType.Warning,
                    message: "Entry is too long. Please enter only 3 digits.",
                    description: "",
                  };
                  getNotis.push(oMessage);
                } else if (parseInt(...copieObject.EmpPSP).length > 3) {
                  oMessage = {
                    title: "รายการ: ItemNo " + oSelectedObject.ItemNo,
                    subtitle: "",
                    type: MessageType.Warning,
                    message: "Entry is too long. Please enter only 3 digits.",
                    description: "",
                  };
                  getNotis.push(oMessage);
                } else {
                  postlist.push(copieObject);

                }
                // if (parseInt(copieObject.BreakTime) > 0) {
                //   postlist.push(copieObject);
                // } else {
                //   
                //   oMessage = {
                //     title: "รายการ: ItemNo " + oSelectedObject.ItemNo,
                //     subtitle: "",
                //     type: MessageType.Warning,
                //     message: "โปรดระบุ Break Time",
                //     description: "",
                //   };
                //   getNotis.push(oMessage);

                // }
              }
            }


          }

        });



        Promise.all(postlist)
          .then(async function (aData) {
            var postArray = aData.filter((element) => element !== null);

            if (postArray.length > 0) {
              var result = await that.createOdata(
                "ConfirmationListSet",
                {
                  ConfirmationItem: postArray,
                },
                sType
              );
              result.forEach((msg, index) => {
                var tempModel = that._TempModel;

                var foudObject = tempModel.findIndex(obj => (obj.Order + obj.Operation + obj.ItemNo) === msg.key)
                if (foudObject !== -1) {
                  tempModel.splice(foudObject, 1);
                  that._UpdateTemp(tempModel);
                }

                getNotis.push(msg);
                if (postArray.length == index + 1) {
                  that._handleRefresh(oModel);
                }
              });
            } else {
              that._handleRefresh(oModel);
            }
          })
          .catch(function (err) {

          });



      },
      doMessageboxAction: function (sType, item, oSelectedObject) {

        var that = this;
        return new Promise(function (resolve, reject) {
          sap.m.MessageBox.warning(
            "รายการ " +
            item.ItemNo +
            " ไม่ได้ระบุ End Date/Time ยืนยันการส่งหรือไม่?",
            {
              actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
              emphasizedAction: MessageBox.Action.OK,
              onClose: function (oAction) {
                if (oAction === sap.m.MessageBox.Action.OK) {

                  resolve(item); // or some other variable
                } else {
                  resolve(null);
                }
              },
            }
          );
        });
      },
      _UpdateTemp: function (sTenp) {
        var tempModel = jQuery.sap
          .storage(jQuery.sap.storage.Type.local)
          .get("TempModel");

        jQuery.sap.storage(jQuery.sap.storage.Type.local).put("TempModel", {
          GI: tempModel.GI,
          GR: tempModel.GR,
          GRUsed: tempModel.GRUsed,
          Flushing: tempModel.Flushing,
          TimeCon: sTenp,
          Damage: tempModel.Damage,
        });
      },
      _handleEdit: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableTimeConPO = this.getView().byId("tableTimeConPO");
        tableTimeConPO.setMode("MultiSelect");
        // var TimeConPO = this.getView().byId("TimeConPO"),
        //   footerState = TimeConPO.getShowFooter() ? false : true;
        // TimeConPO.setShowFooter(footerState);
      },
      _handleDelete: function (oEvent) {
        var EditBtn = this.getView().byId("EditBtn"),
          EditState = EditBtn.getVisible() ? false : true,
          DeleteBtn = this.getView().byId("DeleteBtn"),
          DeleteState = DeleteBtn.getVisible() ? false : true;
        EditBtn.setVisible(EditState);
        DeleteBtn.setVisible(DeleteState);

        var tableTimeConPO = this.getView().byId("tableTimeConPO");
        tableTimeConPO.setMode("Delete");

      },
      _handleCancel: function (oEvent) {
        var TimeConPO = this.getView().byId("TimeConPO"),
          footerState = TimeConPO.getShowFooter() ? false : true,
          tableTimeConPO = this.getView().byId("tableTimeConPO");
        TimeConPO.setShowFooter(footerState);

        tableTimeConPO.setMode("None");

        // var TimeConPOPage = this.getView().byId("TimeConPO"),
        //   tableTimeConPO = this.getView().byId("tableTimeConPO"),
        //   footerState = TimeConPOPage.getShowFooter() ? false : true;
        // TimeConPOPage.setShowFooter(footerState);
        // var oModel = this.getView().getModel("TimeConPO");
        // oModel.setProperty("/messageNoti", []);

        // tableTimeConPO.setMode("None");
      },
      _handleCancelGI: function (oEvent) {
        var oButton = oEvent.getSource();
        var oModel = this.getView().getModel("TimeConPO");
        oModel.setProperty("/messageNoti", []);
        var getNotis = oModel.getProperty("/messageNoti");
        var oContext = oButton.getBindingContext("TimeConPO");
        var oData = oContext.getObject();


        var that = this;
        MessageBox.warning(
          "คุณแน่ใจที่จะ Cancel รายการ ItemNo:" + oData.ItemNo,
          {
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            emphasizedAction: MessageBox.Action.OK,
            onClose: function (sAction) {
              if (sAction === "OK") {
                var cancelObj = {
                  Plant: oData.Plant,
                  WorkCenter: oData.WorkCenter,
                  ScheduledStart: oData.CreateDate,
                  ProductionOrder: oData.Order,
                  OperationActivityNo: oData.Operation,
                  ItemNo: oData.ItemNo,
                  Cancelled: true,
                  ClrCancelled: false,
                };


                that._oModel.create(
                  "/CancelDocumentSet",
                  {
                    ItemSet: [cancelObj],
                  },
                  {
                    success: function (data) {

                      Object.entries(data.ItemSet.results).forEach(
                        ([key, val]) => {
                          var type, msg, description;
                          if (val["Return"].Type === "S") {
                            type = MessageType.Success;
                            msg = "Successfully canceled";
                            description = val["Return"].Message;
                          } else if (val["Return"].Type === "E") {
                            type = MessageType.Warning;
                            msg = "Cancel failed.";
                            description = val["Return"].Message;
                          } else {
                            type = MessageType.None;
                            msg = "";
                            description = "";
                          }
                          var message = {
                            title: "ProductCode: " + val.Material,
                            subtitle: "ProductCode: " + val.Material,
                            type: type,
                            message: msg,
                            description: description,
                          };
                          getNotis.push(message);
                        }
                      );
                      that._handleRefresh(oModel);
                    },
                    error: function (error) {
                      console.error(error);
                    },
                  }
                );
              }
            },
          }
        );
      },
      onDelete: async function (oEvent) {

        var oModel = this.getView().getModel("TimeConPO");
        var getNotis = oModel.getProperty("/messageNoti");
        var getDelete = oEvent.getParameters("listItem").listItem;
        var getObject = getDelete.getBindingContext("TimeConPO").getObject();
        var ComponentList = oModel.getProperty("/ComponentList");
        var tempModel = this._TempModel;
        // var getApprove = oCell.getProperty("Confirmation");
        // if (getApprove == "0000000000" || getApprove == "") {
        var that = this;

        if (getObject.temp === true) {
          getObject = getObject;

        } else {
          const BatchStatus = await that.getBatchStatus(getObject.ItemNo, false);
          if (BatchStatus.results.length > 0) {
            getObject = BatchStatus.results[0];
          }
        }
        console.log(getObject)
        if (getObject.Confirmation.length === 0) {
         MessageBox.warning("คุณแน่ใจที่จะลบรายการ" + getObject.ItemNo, {
              actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
              emphasizedAction: MessageBox.Action.OK,
              onClose: async function (sAction) {
                if (sAction === "OK") {
                  var copieObject = {
                    ...getObject,
                  };

                  if (copieObject.temp === true) {
                    var tempKey = copieObject.Order + copieObject.Operation + copieObject.ItemNo;
                    var foudObject = tempModel.findIndex(obj => (obj.Order + obj.Operation + obj.ItemNo) === tempKey)
                    tempModel.splice(foudObject, 1);
                    that._UpdateTemp(tempModel);
                    getNotis.push({
                      title: "รายการ: " + getObject.ItemNo,
                      subtitle: "",
                      type: MessageType.Success,
                      message: "ลบสำเร็จ",
                      description:
                        "รายการ: " + getObject.ItemNo + "ลบสำเร็จ",
                    });
                    // oModel.refresh(true)
                    that._handleRefresh(oModel);

                  } else {
                    var iIndexToRemove = ComponentList.findIndex(function (item) {
                      return item === getObject;
                    });
                    if (iIndexToRemove !== -1) {
                      ComponentList.splice(iIndexToRemove, 1);
                      oModel.setProperty("/ComponentList", ComponentList);
                      var setPathDelete = "ConfirmationListSet(Order='" + getObject.Order +
                        "',Operation='" + getObject.Operation +
                        "',ItemNo='" + getObject.ItemNo + "')";
                      var result = await that.createOdata(
                        setPathDelete,
                        getObject,
                        "Delete"
                      );

                      getNotis.push(result[0])
                      that._handleRefresh(oModel);
                      // that._handleUpdateOdata("Delete");

                    }


                  }


                }
              },
            });
        } else {
          if (getObject.Confirmation !== "0000000000" || getObject.Cancelled === true) {
            MessageBox.warning("รายการนี้มีการนำไปออกเอกสารแล้วไม่สามารถลบได้");

          } else {

            MessageBox.warning("คุณแน่ใจที่จะลบรายการ" + getObject.ItemNo, {
              actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
              emphasizedAction: MessageBox.Action.OK,
              onClose: async function (sAction) {
                if (sAction === "OK") {
                  var copieObject = {
                    ...getObject,
                  };

                  if (copieObject.temp === true) {
                    var tempKey = copieObject.Order + copieObject.Operation + copieObject.ItemNo;
                    var foudObject = tempModel.findIndex(obj => (obj.Order + obj.Operation + obj.ItemNo) === tempKey)
                    tempModel.splice(foudObject, 1);
                    that._UpdateTemp(tempModel);
                    getNotis.push({
                      title: "รายการ: " + getObject.ItemNo,
                      subtitle: "",
                      type: MessageType.Success,
                      message: "ลบสำเร็จ",
                      description:
                        "รายการ: " + getObject.ItemNo + "ลบสำเร็จ",
                    });
                    // oModel.refresh(true)
                    that._handleRefresh(oModel);

                  } else {
                    var iIndexToRemove = ComponentList.findIndex(function (item) {
                      return item === getObject;
                    });
                    if (iIndexToRemove !== -1) {
                      ComponentList.splice(iIndexToRemove, 1);
                      oModel.setProperty("/ComponentList", ComponentList);
                      var setPathDelete = "ConfirmationListSet(Order='" + getObject.Order +
                        "',Operation='" + getObject.Operation +
                        "',ItemNo='" + getObject.ItemNo + "')";
                      var result = await that.createOdata(
                        setPathDelete,
                        getObject,
                        "Delete"
                      );

                      getNotis.push(result[0])
                      that._handleRefresh(oModel);
                      // that._handleUpdateOdata("Delete");

                    }


                  }


                }
              },
            });


          }
        }


        // var getDelete = oEvent.getParameters("listItem").listItem;
        // var getpath = getDelete.getBindingContext("TimeConPO").getObject();
        // var oModel = this.getView().getModel("TimeConPO");
        // var ComponentList = oModel.getProperty("/ComponentList");
        // var ComponentTemp = oModel.getProperty("/ComponentTemp");
        // var that = this;
        // MessageBox.warning("คุณแน่ใจที่จะลบรายการ" + getpath.ItemNo, {
        //   actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
        //   emphasizedAction: MessageBox.Action.OK,
        //   onClose: function (sAction) {
        //     if (sAction === "OK") {
        //       var iIndexToRemove = ComponentList.findIndex(function (item) {
        //         return item === getpath;
        //       });
        //       var iIndexToRemoveTemp = ComponentTemp.findIndex(function (item) {
        //         return item === getpath;
        //       });
        //       
        //       if (iIndexToRemoveTemp !== -1) {
        //         ComponentTemp.splice(iIndexToRemoveTemp, 1);
        //         oModel.setProperty("/ComponentTemp", ComponentTemp);

        //         that._UpdateTemp(ComponentTemp);
        //       }
        //       if (iIndexToRemove !== -1) {


        //         ComponentList.splice(iIndexToRemove, 1);
        //         oModel.setProperty("/ComponentList", ComponentList);
        //       }

        //       that._handleUpdateOdata("Post");
        //     }
        //   },
        // });
      },
      onValueHelpWorkCenter: function (oEvent) {
        // this.setStroageLocate = oEvent.getSource();
        var sInputValue = oEvent.getSource().getValue();
        this._SelectWorkCenter.then(function (oDialog) {
          oDialog.open(sInputValue);
        });
      },
      onValueHelpFraction: function (oEvent) {

        var sInputValue = oEvent.getSource().getValue();
        this._FractionDialog.then(function (oDialog) {
          // oDialog.getBinding("items").filter(oFilter);
          oDialog.open(sInputValue);
        });
      },
      _onFilterSearch: function (oEvent, oDailogName) {
        var sValue = oEvent.getParameter("value");

        var oFilter = [];
        if (oDailogName == "WC") {
          oFilter.push(
            new Filter("WorkCenter", FilterOperator.Contains, sValue),
            new Filter("Description", FilterOperator.Contains, sValue)
          );
          oFilter = new sap.ui.model.Filter(oFilter, false);
        } else if (oDailogName == "Fraction") {
          oFilter.push(new Filter("Fraction", FilterOperator.Contains, sValue))
        }

        var oBinding = oEvent.getParameter("itemsBinding");
        oBinding.filter(oFilter);
        // oFilter.push(
        //   new Filter("StorageLocation", FilterOperator.Contains, sValue),
        //   new Filter("Description", FilterOperator.Contains, sValue)
        // );
        // oFilter = new sap.ui.model.Filter(oFilter, false);
        // 
        // var oBinding = oEvent.getParameter("itemsBinding");
        // oBinding.filter(oFilter);
      },
      onLiveChange: function (oEvent) {
        var input = oEvent.getSource();

        input.setValue(input.getValue().toUpperCase());
      },
      onChangeWorkCenter: function (oEvent) {
        var oInput = oEvent.getSource();
        var getInputValue;
        var batchDialogModel = this.oBatchDialog.getModel();
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
          oInput.setValue(getInputValue);
        }
        batchDialogModel.setProperty("/ActWorkCenter", getInputValue);
      },
      onChangeFraction: function (oEvent) {
        var oInput = oEvent.getSource();
        var getInputValue;
        var batchDialogModel = this.oBatchDialog.getModel();
        if (oEvent.getParameter("selectedItem")) {
          getInputValue = oEvent.getParameter("selectedItem").getText();
        } else if (oEvent.getParameter("value")) {
          getInputValue = oEvent.getParameter("value");
          oInput.setValue(getInputValue);
        }
        batchDialogModel.setProperty("/Fraction", getInputValue);
      },
      _onFilterConfirm: function (oEvent, oDailogName) {
        var oSelectedItem = oEvent.getParameter("selectedContexts");
        var batchDialogModel = this.oBatchDialog.getModel();
        oEvent.getSource().getBinding("items").filter([]);
        if (!oSelectedItem) {
          return;
        }
        var getBatchObj = oSelectedItem[0].getObject();
        if (oDailogName === "Fraction") {
          batchDialogModel.setProperty("/Fraction", getBatchObj.Fraction);

        } else if (oDailogName === "WC") {
          batchDialogModel.setProperty("/ActWorkCenter", getBatchObj.WorkCenter);

        }

      },
      _handleRefresh: function (oModel) {
        oModel.refresh(true);
        this._reFetchOrder();
        var oMessagePopover = Fragment.byId(
          this.createId("MessageNoti"),
          "_Message"
        );
        oMessagePopover.setModel(oModel);
      },
      _onCancelButtonPress: function (sEvent) {
        var inPutDialog = Fragment.byId(
          this.createId("addPoFragment"),
          "ProductCodeIuput"
        );
        inPutDialog.setValue();
        this.oDialog.close();
      },
      _onMessagePopoverPress: function (oEvent) {
        var oSourceControl = oEvent.getSource();
        this._MessageNoti.then(
          function (oMessagePopover) {
            oMessagePopover.openBy(oSourceControl);
          }.bind(this)
        );
      },
      onCurrentTime: function (oEvent, oType) {
        var currentDate = new Date();
        var year = currentDate.getFullYear();
        var month = (currentDate.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-based
        var day = currentDate.getDate().toString().padStart(2, '0');
        var fullDate = `${year}-${month}-${day}`;
        var hours = currentDate.getHours();
        var minutes = currentDate.getMinutes();
        var seconds = currentDate.getSeconds();
        var milliseconds = currentDate.getMilliseconds();
        // Calculate the total milliseconds since midnight
        var totalMilliseconds = (hours * 60 * 60 * 1000) + (minutes * 60 * 1000) + (seconds * 1000) + milliseconds;
        var batchDialogModel = this.oBatchDialog.getModel();

        batchDialogModel.setProperty("/" + oType, { ms: totalMilliseconds, __edmType: 'Edm.Time' });
        if (oType === "ExeEndTime") {
          batchDialogModel.setProperty("/ExeEndDate", fullDate);
        } else if (oType === "ExeStartTime") {

          batchDialogModel.setProperty("/ExeStartDate", fullDate);
        }
      },
      _onItemPress: async function (oEvent) {
        var oCell = oEvent.getSource().getBindingContext("TimeConPO");
        var batchForm = Fragment.byId(
          this.createId("BatchDialog"),
          "batchForm"
        );
        let getObject = oCell.getObject();
        if (getObject.temp === true) {
          getObject = getObject;

        } else {
          const BatchStatus = await this.getBatchStatus(getObject.ScreenType, getObject.ItemNo, false);
          if (BatchStatus.results.length > 0) {
            getObject = BatchStatus.results[0];
          }
        }

        // var getApprove = oCell.getProperty("Confirmation");
        // var getCancel = oCell.getProperty("Cancelled");
        var checkEdit = false;
        if (getObject.Confirmation === "0000000000" || getObject.Confirmation === "") {
          checkEdit = true;
        } else {
          if (getObject.Cancelled === false) {
            checkEdit = false;
          } else if (getObject.Cancelled === true) {
            checkEdit = true;
          }
        }

        if (checkEdit === true) {
          var getFormat = this._setFormatForm(oCell, "Edit");

          var oDialogModel = new JSONModel({ ...oCell.getObject() });

          batchForm.removeAllFormContainers();
          var fContainer;
          Object.entries(getFormat).forEach(([key, val]) => {
            if (val.header == false) {
              fContainer = new FormContainer({
                formElements: val.element,
              });
            } else {
              fContainer = new FormContainer({
                title: val.header,
                formElements: val.element,
              });
            }

            batchForm.addFormContainer(fContainer);
          });
          this._BatchDialog.then(
            function (oDialog) {
              this.oBatchDialog = oDialog;
              oDialog.setModel(oDialogModel);
              oDialog.setModel(oCell.sPath, "Path");
              oDialog.open();
            }.bind(this)
          );
        } else {
          MessageBox.warning(
            "รายการนี้มีการนำไปออกเอกสารแล้วไม่สามารถแก้ไขได้"
          );
        }
      },
      _setFormatForm: function (oContext, sType) {
        var result = TimeConForm.findFormName();
        var fElements = [];
        var element;
        var FormEML = [];
        Object.entries(result).forEach(([key, value]) => {
          element = this._detectBidingID(value, oContext, sType);
          FormEML.push(element);
          fElements.push({
            header: value.headerText,
            element: element,
          });
        });
        const transformedArray = [];
        for (const item of fElements) {
          const existingGroup = transformedArray.find(
            (group) => group.header === item.header
          );

          if (existingGroup) {
            existingGroup.element.push(item.element);
          } else {
            transformedArray.push({
              header: item.header,
              element: [item.element],
            });
          }
        }
        return transformedArray;
      },

      _detectBidingID: function (oValForm, oContext, sType) {
        var result;
        // var that = this;
        switch (oValForm.valueID) {
          case "OperationText":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.Text({
                  text: this._PassDB.OperationText,
                }),
              ],
            });
            break;

          case "ExeStartDate":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.DatePicker({
                  value: {
                    path: "/ExeStartDate",
                  },
                  maxDate: new Date(),
                  type: "sap.ui.model.type.Date",
                  valueFormat: "yyyy-MM-dd",
                  formatOptions: {
                    source: {
                      pattern: "yyyy-MM-dd",
                    },
                  },
                  enabled: true,
                  editable: true,
                }),
              ],
            });
            break;
          case "ExeStartTime":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.TimePicker({
                  value: {
                    path: "/ExeStartTime",
                    type: "sap.ui.model.odata.type.Time",
                  },
                  // showCurrentTimeButton: true,
                  valueFormat: "HH:mm:ss",
                  displayFormat: "HH:mm",
                  enabled: true,
                  editable: true,
                }),
                new sap.m.Button({
                  layoutData: new GridData({
                    span: "XL1 L2 M2 S4",
                  }),
                  text: "Now Time",
                  enabled: true,
                  editable: true,
                  press: function (oEvent) {
                    this.onCurrentTime(oEvent, "ExeStartTime");
                  }.bind(this)
                })
              ],
            });
            break;
          case "ExeEndDate":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.DatePicker({
                  value: {
                    path: "/ExeEndDate",
                  },
                  minDate: {
                    path: "/ExeStartDate",
                    formatter: function (sValue) {
                      if (sValue !== undefined) {
                        return new Date(sValue);
                      }
                      // return parseFloat(sValue);
                    },
                  },
                  // maxDate: new Date(),
                  type: "sap.ui.model.type.Date",
                  valueFormat: "yyyy-MM-dd",
                  formatOptions: {
                    source: {
                      pattern: "yyyy-MM-dd",
                    },
                  },
                  enabled: true,
                  editable: true,
                }),
              ],
            });
            break;
          case "ExeEndTime":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new sap.m.TimePicker({
                  value: {
                    path: "/ExeEndTime",
                    type: "sap.ui.model.odata.type.Time",
                  },
                  // showCurrentTimeButton: true,
                  valueFormat: "HH:mm:ss",
                  displayFormat: "HH:mm:ss",
                  enabled: true,
                  editable: true,
                }),
                new sap.m.Button({
                  layoutData: new GridData({
                    span: "XL1 L2 M2 S4",
                  }),
                  text: "Now Time",
                  enabled: true,
                  editable: true,
                  press: function (oEvent) {
                    this.onCurrentTime(oEvent, "ExeEndTime");
                  }.bind(this)
                })
              ],
            });
            break;
          case "BreakTime":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/BreakTime",
                    formatter: function (sValue) {
                      return parseInt(sValue);
                    },
                  },
                  liveChange: this.onChange.bind(this),
                  type: "Number",
                  description: "Min",
                  fieldWidth: "60%",
                  editable: true,
                }),
              ],
            });
            break;
          case "Total":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  // enabled: setEnable,
                  value: {
                    // {
                    parts: [
                      {
                        path: "/ExeStartDate",
                      },
                      {
                        path: "/ExeStartTime",
                      },
                      {
                        path: "/ExeEndDate",
                      },
                      {
                        path: "/ExeEndTime",
                      },
                      {
                        path: "/BreakTime",
                      },
                    ],
                    formatter: this._formatProcessTime.bind(this),
                  },
                  valueLiveUpdate: true,
                  enabled: false,
                }),
              ],
            });
            break;
          case "ActWorkCenter":
            var oInputHelp = new Input({
              enabled: true,
              showValueHelp: true,
              valueHelpOnly: false,
              showSuggestion: true,
              suggestionItems: {
                path: "TimeConPO>/WorkCenterList",
                template: new sap.ui.core.Item({
                  text: "{TimeConPO>WorkCenter}",
                }),
              },
              suggestionItemSelected: function (oEvent) {
                this.onChangeWorkCenter(oEvent);
              }.bind(this),
              liveChange: function (oEvent) {
                this.onLiveChange(oEvent);
              }.bind(this),
              change: function (oEvent) {
                this.onLiveChange(oEvent);
              }.bind(this),
              valueHelpRequest: this.onValueHelpWorkCenter.bind(this),
              value: {
                path: "/ActWorkCenter",
              },
              valueLiveUpdate: true,
              showClearIcon: true,
            });

            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });
            break;
          case "EmpPSP":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  name: oValForm.valueID,
                  value: {
                    path: "/EmpPSP", type: 'sap.ui.model.type.Integer'
                  },
                  // type: "Number",
                  liveChange: this.liveChangeEmp.bind(this),
                  // liveChange: function (oEvent) {
                  //   var input = oEvent.getSource();
                  //   var value = input.getValue();

                  //   // Ensure only integer values
                  //   if (!/^\d*$/.test(value)) {
                  //     value = value.replace(/[^\d]/g, ''); // Remove non-digit characters
                  //   }
                  //   if (value.length > 3) {
                  //     input.setValueState("Warning")
                  //     input.setValueStateText("Entry is too long. Please use only 3 digits.");
                  //     value = value.substring(0, 3); // Keep only the first 3 digits
                  //   } else if (value.length == 0) {
                  //     input.setValueState("None")
                  //     value = 0;
                  //   } else {
                  //     input.setValueState("None")
                  //   }
                  //   input.setValue(value);

                  // },
                }),
              ],
            });
            break;
          case "EmpOut":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  name: oValForm.valueID,
                  value: {
                    path: "/EmpOut", type: 'sap.ui.model.type.Integer'
                  },
                  liveChange: this.liveChangeEmp.bind(this),
                  // liveChange: function (oEvent) {
                  //   var input = oEvent.getSource();
                  //   var value = input.getValue();

                  //   // Ensure only integer values
                  //   if (!/^\d*$/.test(value)) {
                  //     value = value.replace(/[^\d]/g, ''); // Remove non-digit characters
                  //   }
                  //   if (value.length > 3) {
                  //     input.setValueState("Warning")
                  //     input.setValueStateText("Entry is too long. Please use only 3 digits.");
                  //     value = value.substring(0, 3); // Keep only the first 3 digits
                  //   } else if (value.length == 0) {
                  //     input.setValueState("None")
                  //     value = 0;
                  //   } else {
                  //     input.setValueState("None")
                  //   }
                  //   input.setValue(value);
                  // },
                  // type: "Number",
                }),
              ],
            });
            break;
          case "Remark":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  value: {
                    path: "/Remark",
                  },
                }),
              ],
            });
            break;
          case "ProductQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  name: oValForm.valueID,
                  value: {
                    path: "/ProductQty",
                    type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma(),
                  },
                  change: this.ChageTemp.bind(this),
                  description: "L",
                  fieldWidth: "60%",
                  editable: true,
                }),
              ],
            });
            break;
          case "ResidueQty":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  name: oValForm.valueID,
                  value: {
                    path: "/ResidueQty",
                    type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma(),
                  },
                  change: this.ChageTemp.bind(this),
                  description: "L",
                  fieldWidth: "60%",
                  editable: true,
                }),
              ],
            });
            break;
          case "SolventTemp":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  name: oValForm.valueID,
                  value: {
                    path: "/SolventTemp",
                    type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma1Digit(),
                  },
                  // type :"Number",
                  change: this.ChageTemp.bind(this),
                  description: "C",
                  fieldWidth: "60%",
                  editable: true,
                }),
              ],
            });
            break;
          case "LowerTemp":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  name: oValForm.valueID,
                  value: {
                    path: "/LowerTemp",
                    type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma1Digit(),
                  },
                  // type :"Number",
                  change: this.ChageTemp.bind(this),
                  description: "C",
                  fieldWidth: "60%",
                  editable: true,
                }),
              ],
            });
            break;
          case "UpperTemp":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  name: oValForm.valueID,
                  value: {
                    path: "/UpperTemp",
                    type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma1Digit(),
                  },
                  // type :"Number",
                  change: this.ChageTemp.bind(this),
                  description: "C",
                  fieldWidth: "60%",
                  editable: true,
                }),
              ],
            });
            break;
          case "Pressure":
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [
                new Input({
                  name: oValForm.valueID,
                  value: {
                    path: "/Pressure",
                    type: 'sap.ui.model.type.Float',
                    formatOptions: customFormat.formatComma2Digit(),
                    // formatter: function (sValue) {
                    //   return parseInt(sValue);
                    // },
                  },
                  // type :"Number",
                  change: this.ChageTemp.bind(this),
                  description: "Barg",
                  fieldWidth: "60%",
                  editable: true,
                }),
              ],
            });
            break;
          case "Fraction":
            oInputHelp = new Input({
              showValueHelp: true,
              showSuggestion: true,
              suggestionItems: {
                path: "TimeConPO>/FractionList",
                template: new sap.ui.core.Item({
                  text: "{TimeConPO>Fraction}",
                }),
              },
              valueHelpRequest: this.onValueHelpFraction.bind(this),
              value: {
                path: "/Fraction",
              },
              valueLiveUpdate: true,
              showClearIcon: true,
              suggestionItemSelected: function (oEvent) {
                this.onChangeFraction(oEvent);
              }.bind(this),
              liveChange: function (oEvent) {
                this.onChangeFraction(oEvent);
              }.bind(this),
              change: function (oEvent) {
                this.onChangeFraction(oEvent);
              }.bind(this),
            });
            result = new FormElement({
              label: new Label({
                text: oValForm.label,
              }),
              fields: [oInputHelp],
            });

            break;
        }
        return result;
      },
      ChageTemp: function (oEvent) {
        var input = oEvent.getSource();
        var getName = input.getName();
        var getValue = oEvent.getParameter("value");
        var sNewValue;
        console.log(getName)
        if (getName === "ProductQty" || getName === "ResidueQty") {
          sNewValue = oEvent.getParameter("value").replace(/[^0-9.]/g, '');
          // getValue.replace(/[^0-9.]/g, '');
        } else {
          if (getName === "Pressure") {
            sNewValue = parseFloat(getValue).toFixed(2);

          } else {
            sNewValue = parseFloat(getValue).toFixed(1);

          }

        }


        if (isNaN(sNewValue)) {
          sNewValue = 0.000;
        } else {
          sNewValue = sNewValue;
        }
        input.setValue(sNewValue);
      },

      liveChangeEmp: function (oEvent) {
        var input = oEvent.getSource();
        var value = input.getValue();
        // Ensure only integer values
        if (!/^\d*$/.test(value)) {
          value = value.replace(/[^\d]/g, ''); // Remove non-digit characters
        }
        if (value.length > 3) {
          input.setValueState("Warning")
          input.setValueStateText("Entry is too long. Please use only 3 digits.");
          value = value.substring(0, 3); // Keep only the first 3 digits
        } else if (value.length == 0) {
          input.setValueState("None")
          value = 0;
        } else {
          input.setValueState("None")
        }
        input.setValue(value);
      },

    });
  }
);
