from rest_framework import mixins, permissions, viewsets

from ..models import Report
from ..serializers import ReportReviewSerializer, ReportSerializer


class ReportViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Anyone logged in can report. Only admins can read reports and close them."""

    queryset = Report.objects.select_related("reporter", "post", "comment")
    filterset_fields = ["status", "reason"]
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_permissions(self):
        if self.action == "create":
            return [permissions.IsAuthenticated()]
        return [permissions.IsAdminUser()]

    def get_serializer_class(self):
        if self.action in ("update", "partial_update"):
            return ReportReviewSerializer
        return ReportSerializer

    def perform_create(self, serializer):
        serializer.save(reporter=self.request.user)
