from rest_framework import permissions, status
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.response import Response

from ..serializers import ContentImageSerializer


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
@parser_classes([MultiPartParser])
def upload_image(request):
    """Store a picture for use inside a post. Send it as multipart form data in `image`."""
    serializer = ContentImageSerializer(data=request.data, context={"request": request})
    serializer.is_valid(raise_exception=True)
    serializer.save(uploader=request.user)
    return Response({"url": serializer.data["url"]}, status=status.HTTP_201_CREATED)
